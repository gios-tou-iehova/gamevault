<?php

namespace App\Jobs;

use App\Mail\DigitalDeliveryMail;
use App\Mail\PhysicalDispatchMail;
use App\Models\DeliveryLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PhysicalAllocation;
use App\Models\VaultKey;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * ProcessFulfillment
 *
 * Dispatched after a payment is confirmed. Routes each order line item to
 * the correct fulfillment path:
 *
 *   NON-VISUAL (digital) → allocate an encrypted vault key → email dispatch
 *   VISUAL (physical)    → create physical_allocation record → email dispatch
 *
 * Idempotency guarantee:
 *   Each (order_item_id, attempt_type) pair is recorded in delivery_logs with
 *   a deterministic idempotency_key. Before doing any work the job checks
 *   whether that key already has a 'sent' record — if so, it skips silently.
 *
 * Exponential back-off:
 *   On email failure the job is released back onto the queue with a delay
 *   of 30 * 2^(attempt-1) seconds, capped at 3 600 s. The attempt counter
 *   is stored in the delivery_log row so it survives queue restarts.
 *
 * High-risk SKUs (GV-0101, GV-0102, GV-0107, GV-0109, GV-0111):
 *   These are set to fulfillment_status=pending_verification and NOT
 *   fulfilled automatically. An admin must review before dispatch.
 */
class ProcessFulfillment implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /** Maximum total queue attempts before the job is moved to failed_jobs. */
    public int $tries = 6;

    /** Seconds before a running job is considered stuck and re-queued. */
    public int $timeout = 60;

    public function __construct(public readonly int $orderId) {}

    // -------------------------------------------------------------------------
    // Entry point
    // -------------------------------------------------------------------------

    public function handle(): void
    {
        $order = Order::with(['items.product', 'user'])->find($this->orderId);

        if (! $order) {
            Log::error("ProcessFulfillment: order {$this->orderId} not found.");
            return;
        }

        if ($order->payment_status !== 'paid') {
            Log::warning("ProcessFulfillment: order {$this->orderId} is not paid — skipping.");
            return;
        }

        foreach ($order->items as $item) {
            try {
                $this->fulfillItem($order, $item);
            } catch (\Throwable $e) {
                Log::error("ProcessFulfillment: item {$item->id} failed.", [
                    'order_id' => $this->orderId,
                    'error' => $e->getMessage(),
                ]);
                // Individual item failure must not block other items.
                // The delivery_log row already has status=failed; the retry
                // command or admin can re-dispatch this item independently.
            }
        }
    }

    // -------------------------------------------------------------------------
    // Per-item routing
    // -------------------------------------------------------------------------

    private function fulfillItem(Order $order, OrderItem $item): void
    {
        // Already fulfilled — nothing to do.
        if (in_array($item->fulfillment_status, ['allocated', 'dispatched', 'delivered'], true)) {
            return;
        }

        // High-risk SKUs need manual admin verification first.
        $sku = $item->product?->sku ?? '';
        if (in_array($sku, OrderItem::highRiskSkus(), true) || $item->requires_manual_review) {
            $item->update(['fulfillment_status' => 'pending_verification']);
            Log::info("ProcessFulfillment: item {$item->id} flagged for manual review (SKU {$sku}).");
            return;
        }

        if ($item->isDigital()) {
            $this->fulfillDigital($order, $item);
        } else {
            $this->fulfillPhysical($order, $item);
        }
    }

    // -------------------------------------------------------------------------
    // NON-VISUAL: assign vault key + send delivery email
    // -------------------------------------------------------------------------

    private function fulfillDigital(Order $order, OrderItem $item): void
    {
        $attemptType = 'initial_dispatch';

        // --- Idempotency gate ---
        if (DeliveryLog::alreadyDispatched($item->id, $attemptType)) {
            Log::info("ProcessFulfillment: digital item {$item->id} already dispatched — skipping.");
            return;
        }

        $idempotencyKey = DeliveryLog::buildIdempotencyKey($item->id, $attemptType);

        // --- Key allocation (inside transaction with row lock) ---
        $vaultKey = DB::transaction(function () use ($item) {
            $sku = $item->product?->sku ?? '';

            $key = VaultKey::available()
                ->when($sku !== '', fn ($q) => $q->forSku($sku))
                ->lockForUpdate()
                ->first();

            if (! $key) {
                // No key in stock — log and mark for manual intervention.
                $item->update(['fulfillment_status' => 'failed']);
                Log::error("ProcessFulfillment: no available vault key for SKU {$sku}, item {$item->id}.");
                return null;
            }

            $key->update([
                'status' => 'assigned',
                'assigned_to_order_item_id' => $item->id,
                'assigned_at' => now(),
                // Clear any prior reservation
                'reserved_for_order_item_id' => null,
                'reserved_at' => null,
            ]);

            $item->update([
                'fulfillment_status' => 'allocated',
                'fulfilled_at' => now(),
            ]);

            return $key;
        });

        if (! $vaultKey) {
            return; // No key — already logged above.
        }

        // --- Email dispatch ---
        $log = DeliveryLog::create([
            'order_id' => $order->id,
            'order_item_id' => $item->id,
            'vault_key_id' => $vaultKey->id,
            'attempt_type' => $attemptType,
            'idempotency_key' => $idempotencyKey,
            'status' => 'pending',
            'attempt_number' => 1,
        ]);

        try {
            $messageId = $this->sendDigitalEmail($order, $item, $vaultKey);

            $log->update([
                'status' => 'sent',
                'provider_message_id' => $messageId,
            ]);

            $item->update(['fulfillment_status' => 'dispatched']);

            Log::info("ProcessFulfillment: digital delivery email sent for item {$item->id}.");
        } catch (\Throwable $e) {
            $this->handleEmailFailure($log, $e);
        }
    }

    // -------------------------------------------------------------------------
    // VISUAL: create physical allocation + send dispatch email
    // -------------------------------------------------------------------------

    private function fulfillPhysical(Order $order, OrderItem $item): void
    {
        $attemptType = 'initial_dispatch';

        if (DeliveryLog::alreadyDispatched($item->id, $attemptType)) {
            return;
        }

        $idempotencyKey = DeliveryLog::buildIdempotencyKey($item->id, $attemptType);

        // Create the physical allocation record if not already present.
        $allocation = PhysicalAllocation::firstOrCreate(
            ['order_item_id' => $item->id],
            ['dispatch_status' => 'pending_pick']
        );

        $item->update(['fulfillment_status' => 'allocated']);

        $log = DeliveryLog::create([
            'order_id' => $order->id,
            'order_item_id' => $item->id,
            'vault_key_id' => null,
            'attempt_type' => $attemptType,
            'idempotency_key' => $idempotencyKey,
            'status' => 'pending',
            'attempt_number' => 1,
        ]);

        try {
            $messageId = $this->sendPhysicalEmail($order, $item, $allocation);

            $log->update([
                'status' => 'sent',
                'provider_message_id' => $messageId,
            ]);

            $item->update(['fulfillment_status' => 'dispatched']);

            Log::info("ProcessFulfillment: physical dispatch email sent for item {$item->id}.");
        } catch (\Throwable $e) {
            $this->handleEmailFailure($log, $e);
        }
    }

    // -------------------------------------------------------------------------
    // Email senders — return provider message ID string
    // -------------------------------------------------------------------------

    private function sendDigitalEmail(Order $order, OrderItem $item, VaultKey $vaultKey): string
    {
        $mailable = new DigitalDeliveryMail($order, $item, $vaultKey);
        Mail::to($order->user->email)->send($mailable);

        // Laravel's log mailer does not return a real ID; use a synthetic one.
        return 'msg-' . uniqid('', true);
    }

    private function sendPhysicalEmail(Order $order, OrderItem $item, PhysicalAllocation $allocation): string
    {
        $mailable = new PhysicalDispatchMail($order, $item, $allocation);
        Mail::to($order->user->email)->send($mailable);

        return 'msg-' . uniqid('', true);
    }

    // -------------------------------------------------------------------------
    // Failure + back-off
    // -------------------------------------------------------------------------

    private function handleEmailFailure(DeliveryLog $log, \Throwable $e): void
    {
        $nextAttempt = $log->attempt_number + 1;
        $delaySecs = DeliveryLog::backoffSeconds($nextAttempt);
        $nextRetry = now()->addSeconds($delaySecs);

        $log->update([
            'status' => 'failed',
            'failure_reason' => $e->getMessage(),
            'attempt_number' => $nextAttempt,
            'next_retry_at' => $nextRetry,
        ]);

        Log::warning("ProcessFulfillment: email failed for delivery_log {$log->id}. Retry at {$nextRetry}.", [
            'error' => $e->getMessage(),
            'next_attempt' => $nextAttempt,
        ]);

        // Release back to the queue only if under the try limit.
        if ($nextAttempt <= $this->tries) {
            $this->release($delaySecs);
        } else {
            $this->fail($e);
        }
    }
}
