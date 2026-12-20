<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessFulfillment;
use App\Mail\DigitalDeliveryMail;
use App\Mail\PhysicalDispatchMail;
use App\Models\DeliveryLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\VaultKey;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;

class FulfillmentController extends Controller
{
    // -------------------------------------------------------------------------
    // GET /api/orders/{orderNumber}/fulfillment
    //
    // Returns fulfillment status for every line item in the order.
    // Digital items include their masked key (never the raw value).
    // Physical items include tracking info if available.
    // -------------------------------------------------------------------------

    public function status(Request $request, string $orderNumber): JsonResponse
    {
        $order = Order::with([
            'items.assignedVaultKey',
            'items.physicalAllocation',
            'items.deliveryLogs' => fn ($q) => $q->latest()->limit(1),
        ])
            ->where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $items = $order->items->map(function (OrderItem $item) {
            $data = [
                'order_item_id'       => $item->id,
                'product_name'        => $item->product_name,
                'division'            => $item->division,
                'fulfillment_status'  => $item->fulfillment_status,
                'requires_manual_review' => $item->requires_manual_review,
                'fulfilled_at'        => $item->fulfilled_at?->toISOString(),
            ];

            // NON-VISUAL: include masked key preview and reveal availability
            if ($item->isDigital()) {
                $key = $item->assignedVaultKey;
                $data['digital'] = [
                    'has_key'     => $key !== null,
                    'masked_key'  => $key?->masked(),
                    'platform'    => $key?->platform,
                    'region'      => $key?->region,
                    'denomination'=> $key?->denomination,
                    'can_reveal'  => $key !== null && $item->fulfillment_status === 'dispatched',
                ];
            }

            // VISUAL: include dispatch and tracking info
            if ($item->isPhysical()) {
                $alloc = $item->physicalAllocation;
                $data['physical'] = [
                    'dispatch_status' => $alloc?->dispatch_status,
                    'edition_number'  => $alloc?->edition_number,
                    'carrier'         => $alloc?->carrier,
                    'tracking_number' => $alloc?->tracking_number,
                    'tracking_url'    => $alloc?->tracking_url,
                    'dispatched_at'   => $alloc?->dispatched_at?->toISOString(),
                    'delivered_at'    => $alloc?->delivered_at?->toISOString(),
                ];
            }

            // Last delivery event (for UI feedback)
            $lastLog = $item->deliveryLogs->first();
            $data['last_delivery_event'] = $lastLog ? [
                'attempt_type' => $lastLog->attempt_type,
                'status'       => $lastLog->status,
                'created_at'   => $lastLog->created_at->toISOString(),
            ] : null;

            return $data;
        });

        return response()->json([
            'success' => true,
            'data'    => [
                'order_number'    => $order->order_number,
                'payment_status'  => $order->payment_status,
                'order_status'    => $order->status,
                'items'           => $items,
            ],
        ]);
    }

    // -------------------------------------------------------------------------
    // POST /api/orders/{orderNumber}/items/{itemId}/reveal
    //
    // Decrypts and returns the raw vault key for one authenticated customer.
    //
    // Security controls:
    //   - Order must belong to the authenticated user.
    //   - Item must be in 'dispatched' fulfillment_status.
    //   - Rate-limited: max 5 reveals per item per 60 minutes per user.
    //   - Every reveal is logged to delivery_logs with IP + user-agent fingerprint.
    //   - Raw key is NEVER stored in delivery_logs — only the event is recorded.
    // -------------------------------------------------------------------------

    public function revealKey(Request $request, string $orderNumber, int $itemId): JsonResponse
    {
        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $item = OrderItem::where('order_id', $order->id)
            ->findOrFail($itemId);

        // Must be a digital item with an assigned key
        if (! $item->isDigital()) {
            return response()->json([
                'success' => false,
                'message' => 'This item does not have a digital key.',
            ], 422);
        }

        if ($item->fulfillment_status !== 'dispatched') {
            return response()->json([
                'success' => false,
                'message' => 'Your key is not yet available. Status: ' . $item->fulfillment_status,
            ], 422);
        }

        $key = $item->assignedVaultKey;

        if (! $key) {
            return response()->json([
                'success' => false,
                'message' => 'No key is assigned to this item. Please contact support.',
            ], 404);
        }

        // --- Rate limiting: 5 reveals per item per user per 60 minutes ---
        $rateLimiterKey = "reveal:{$request->user()->id}:{$itemId}";
        $maxAttempts    = 5;
        $decaySeconds   = 3600;

        if (RateLimiter::tooManyAttempts($rateLimiterKey, $maxAttempts)) {
            $seconds = RateLimiter::availableIn($rateLimiterKey);
            return response()->json([
                'success' => false,
                'message' => "Too many reveal attempts. Try again in {$seconds} seconds.",
            ], 429);
        }

        RateLimiter::hit($rateLimiterKey, $decaySeconds);

        // --- Decrypt ---
        try {
            $plaintext = $key->decrypt();
        } catch (\Throwable $e) {
            Log::error("RevealKey: decryption failed for vault_key {$key->id}", [
                'error' => $e->getMessage(),
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Key decryption failed. Please contact support.',
            ], 500);
        }

        // --- Audit log (IP + device fingerprint, never the raw key) ---
        $fingerprint = substr(
            hash('sha256', $request->userAgent() . $request->ip()),
            0, 16
        );

        DeliveryLog::create([
            'order_id'                 => $order->id,
            'order_item_id'            => $item->id,
            'vault_key_id'             => $key->id,
            'attempt_type'             => 'reveal',
            'idempotency_key'          => DeliveryLog::buildIdempotencyKey($item->id, 'reveal_' . now()->timestamp),
            'status'                   => 'revealed',
            'claim_ip'                 => $request->ip(),
            'claim_device_fingerprint' => $fingerprint,
            'actor_id'                 => $request->user()->id,
            'metadata'                 => [
                'user_agent' => $request->userAgent(),
            ],
        ]);

        return response()->json([
            'success' => true,
            'data'    => [
                'key'          => $plaintext,
                'platform'     => $key->platform,
                'region'       => $key->region,
                'denomination' => $key->denomination,
                'sku'          => $key->sku,
            ],
        ]);
    }

    // -------------------------------------------------------------------------
    // POST /api/orders/{orderNumber}/items/{itemId}/resend-email
    //
    // Resends the delivery email for one line item.
    //
    // Security controls:
    //   - Order must belong to the authenticated user.
    //   - Rate-limited: max 2 resends per item per user per 24 hours.
    //   - Uses idempotency_key with timestamp so the new resend is a distinct
    //     audit record (not merged with the original dispatch).
    //   - Logged to delivery_logs with attempt_type = 'resend'.
    // -------------------------------------------------------------------------

    public function resendEmail(Request $request, string $orderNumber, int $itemId): JsonResponse
    {
        $order = Order::with('user')
            ->where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $item = OrderItem::with([
            'assignedVaultKey',
            'physicalAllocation',
        ])
            ->where('order_id', $order->id)
            ->findOrFail($itemId);

        if (! in_array($item->fulfillment_status, ['allocated', 'dispatched'], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Email cannot be resent for this item in its current state.',
            ], 422);
        }

        // --- Rate limiting: 2 resends per item per user per 24 hours ---
        $rateLimiterKey = "resend:{$request->user()->id}:{$itemId}";
        $maxAttempts    = 2;
        $decaySeconds   = 86400;

        if (RateLimiter::tooManyAttempts($rateLimiterKey, $maxAttempts)) {
            $seconds = RateLimiter::availableIn($rateLimiterKey);
            return response()->json([
                'success' => false,
                'message' => "Resend limit reached. Try again in " . ceil($seconds / 3600) . " hour(s).",
            ], 429);
        }

        RateLimiter::hit($rateLimiterKey, $decaySeconds);

        // Unique idempotency_key per resend (timestamp-scoped)
        $idempotencyKey = DeliveryLog::buildIdempotencyKey($item->id, 'resend_' . now()->timestamp);

        $log = DeliveryLog::create([
            'order_id'        => $order->id,
            'order_item_id'   => $item->id,
            'vault_key_id'    => $item->assignedVaultKey?->id,
            'attempt_type'    => 'resend',
            'idempotency_key' => $idempotencyKey,
            'status'          => 'pending',
            'actor_id'        => $request->user()->id,
        ]);

        try {
            if ($item->isDigital() && $item->assignedVaultKey) {
                $mailable = new DigitalDeliveryMail($order, $item, $item->assignedVaultKey);
            } elseif ($item->isPhysical() && $item->physicalAllocation) {
                $mailable = new PhysicalDispatchMail($order, $item, $item->physicalAllocation);
            } else {
                $log->update(['status' => 'failed', 'failure_reason' => 'No key or allocation found for resend.']);
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot resend: no delivery data found for this item.',
                ], 422);
            }

            Mail::to($order->user->email)->send($mailable);

            $log->update([
                'status'              => 'sent',
                'provider_message_id' => 'resend-msg-' . uniqid('', true),
            ]);

            Log::info("FulfillmentController: resend email sent for item {$item->id} by user {$request->user()->id}.");

            return response()->json([
                'success' => true,
                'message' => 'Delivery email has been resent.',
            ]);
        } catch (\Throwable $e) {
            $log->update([
                'status'         => 'failed',
                'failure_reason' => $e->getMessage(),
            ]);

            Log::error("FulfillmentController: resend failed for item {$item->id}.", [
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to resend email. Please try again later.',
            ], 500);
        }
    }
}
