<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessFulfillment;
use App\Mail\PaymentApprovedDispatchMail;
use App\Models\Payment;
use App\Models\UserNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

class AdminPaymentController extends Controller
{
    private function authorizeAdmin(Request $request): void
    {
        abort_unless(
            $request->user()?->role === 'admin',
            403,
            'Administrator access required.'
        );
    }

    // GET /api/admin/payments
    public function index(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $payments = Payment::with(['order.user'])
            ->latest()
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $payments,
        ]);
    }

    // POST /api/admin/payments/{id}/approve
    public function approve(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'review_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $payment = DB::transaction(function () use (
            $request,
            $id,
            $validated
        ) {
            $payment = Payment::with('order')
                ->lockForUpdate()
                ->findOrFail($id);

            if (!in_array($payment->status, ['submitted', 'under_review', 'awaiting_confirmations'])) {
                abort(422, 'This payment cannot be approved in its current state.');
            }

            $order = $payment->order;

            if ($order->payment_status !== 'unpaid') {
                abort(422, 'This order is not awaiting payment.');
            }

            // Approval must only happen after independent verification.
            $payment->update([
                'status' => 'confirmed',
                'reviewed_by' => $request->user()->id,
                'review_note' => $validated['review_note'] ?? null,
                'reviewed_at' => now(),
                'confirmed_at' => now(),
            ]);

            $order->update([
                'payment_status' => 'paid',
                'status' => 'processing',
            ]);

            return $payment->fresh();
        });

        // Dispatch fulfillment outside the transaction so the job picks up
        // the committed order state. ProcessFulfillment is idempotent — safe
        // to re-dispatch if the queue retries.
        ProcessFulfillment::dispatch($payment->order_id)
            ->onQueue('fulfillment');

        // Notify user in Dashboard + auto-credit any Gift Card overpayment change to Wallet + send dispatch email
        $order = $payment->order()->with(['user', 'items'])->first();
        $changeCredited = 0.0;
        if ($order && $order->user) {
            $cardTotal = (float) ($payment->itunes_denomination ?? 0);
            if (str_starts_with((string) $payment->payment_method, 'gift_card') && $cardTotal > (float) $order->total) {
                $changeCredited = round($cardTotal - (float) $order->total, 2);
                $newBal = round(((float) ($order->user->wallet_balance ?? 0)) + $changeCredited, 2);
                $order->user->update(['wallet_balance' => $newBal]);

                UserNotification::create([
                    'user_id' => $order->user->id,
                    'type' => 'balance_credited',
                    'title' => 'Gift Card Change Credited: +$' . number_format($changeCredited, 2),
                    'message' => "Your \$" . number_format($cardTotal, 2) . " gift card covered order {$order->order_number} (\$" . number_format((float) $order->total, 2) . "). Your remaining change of \$" . number_format($changeCredited, 2) . " has been added to your GameVault Wallet (New balance: \$" . number_format($newBal, 2) . ").",
                ]);
            }

            UserNotification::create([
                'user_id' => $order->user->id,
                'type' => 'payment_approved',
                'title' => "Payment Approved — Driver On The Way ({$order->order_number})",
                'message' => "Your payment of \${$order->total} {$order->currency} has been approved! Your delivery is cleared and the driver is on the way. Open Driver Chat in your dashboard to message the driver.",
            ]);

            try {
                Mail::to($order->user->email)->send(
                    new PaymentApprovedDispatchMail($order->user, $order, $validated['review_note'] ?? null)
                );
            } catch (\Throwable $e) {
                Log::warning('PaymentApprovedDispatchMail failed', [
                    'order' => $order->order_number,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Payment approved, user notified, and dispatch email sent.',
            'data' => $payment,
        ]);
    }

    // POST /api/admin/payments/{id}/reject
    public function reject(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'review_note' => ['required', 'string', 'max:1000'],
        ]);

        $payment = Payment::findOrFail($id);

        if (!in_array($payment->status, ['submitted', 'under_review', 'awaiting_confirmations'])) {
            return response()->json([
                'success' => false,
                'message' => 'This payment cannot be rejected in its current state.',
            ], 422);
        }

        $payment->update([
            'status' => 'rejected',
            'reviewed_by' => $request->user()->id,
            'review_note' => $validated['review_note'],
            'reviewed_at' => now(),
        ]);

        $order = $payment->order()->with('user')->first();
        if ($order && $order->user) {
            UserNotification::create([
                'user_id' => $order->user->id,
                'type' => 'payment_rejected',
                'title' => "Payment Review Update ({$order->order_number})",
                'message' => "Your payment submission could not be approved: {$validated['review_note']}",
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Payment rejected. The order remains unpaid.',
        ]);
    }

    // GET /api/admin/payments/{id}/proof
    public function proof(Request $request, int $id)
    {
        $this->authorizeAdmin($request);

        $payment = Payment::findOrFail($id);

        abort_unless($payment->proof_path, 404, 'No evidence file found.');

        abort_unless(
            Storage::disk('local')->exists($payment->proof_path),
            404,
            'Evidence file not found.'
        );

        return Storage::disk('local')->download(
            $payment->proof_path
        );
    }

    // GET /api/admin/payments/{id}/files/{index}
    public function viewProofFile(Request $request, int $id, int $index)
    {
        $this->authorizeAdmin($request);

        $payment = Payment::findOrFail($id);
        $files = $payment->metadata['proof_files'] ?? [];

        if (empty($files) && $index === 0 && $payment->proof_path) {
            $path = $payment->proof_path;
        } else {
            abort_unless(isset($files[$index]['path']), 404, 'Proof file not found.');
            $path = $files[$index]['path'];
        }

        abort_unless(Storage::disk('local')->exists($path), 404, 'Stored file not found.');

        $fullPath = Storage::disk('local')->path($path);
        return response()->file($fullPath);
    }
}
