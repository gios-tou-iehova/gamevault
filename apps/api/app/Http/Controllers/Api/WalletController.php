<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VaultNotification;
use App\Models\WalletDeposit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class WalletController extends Controller
{
    // ── User: GET /api/wallet ─────────────────────────────────────────────────

    public function balance(Request $request): JsonResponse
    {
        $user = $request->user();
        return response()->json([
            'success' => true,
            'data'    => [
                'wallet_balance' => (float) $user->wallet_balance,
                'currency'       => 'USD',
                'deposits'       => $user->walletDeposits()
                    ->orderByDesc('created_at')
                    ->limit(10)
                    ->get()
                    ->map(fn ($d) => $this->fmtDeposit($d)),
            ],
        ]);
    }

    // ── User: POST /api/wallet/deposit ────────────────────────────────────────
    // User submits a funding request (gift card, BTC, or crypto wallet).
    // Admin will review and approve — which then credits the wallet.

    public function submitDeposit(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'amount'   => ['required', 'numeric', 'min:100'],
            'method'   => ['required', 'string', 'in:gift_card,btc,crypto_wallet'],
            'provider' => ['required', 'string', 'max:100'],
            'reference'=> ['required', 'string', 'max:500'],
            'proof'    => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf,webp', 'max:8192'],
        ]);

        $proofPath = $request->hasFile('proof')
            ? $request->file('proof')->store('wallet-proofs', 'local')
            : null;

        $deposit = WalletDeposit::create([
            'user_id'      => $request->user()->id,
            'amount'       => $validated['amount'],
            'currency'     => 'USD',
            'method'       => $validated['method'],
            'provider'     => $validated['provider'],
            'reference'    => $validated['reference'],
            'status'       => 'pending',
            'proof_path'   => $proofPath,
            'submitted_at' => now(),
        ]);

        VaultNotification::create([
            'user_id' => $request->user()->id,
            'type'    => 'info',
            'title'   => 'Deposit Submitted — Under Review',
            'body'    => "Your \${$validated['amount']} deposit via {$validated['provider']} has been submitted and is under review. We'll notify you once it's approved.",
            'icon'    => 'wallet',
            'amount'  => $validated['amount'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Deposit submitted! The GameVault team will review and credit your wallet shortly.',
            'deposit' => $this->fmtDeposit($deposit),
        ], 201);
    }

    // ── Admin: GET /api/admin/wallet/deposits ─────────────────────────────────

    public function adminList(Request $request): JsonResponse
    {
        $this->requireAdmin($request);

        $status   = $request->query('status', '');
        $query    = WalletDeposit::with('user')->orderByDesc('created_at');
        if ($status) $query->where('status', $status);

        $deposits = $query->get()->map(fn ($d) => array_merge(
            $this->fmtDeposit($d),
            ['user' => ['id' => $d->user->id, 'name' => $d->user->name, 'email' => $d->user->email]]
        ));

        return response()->json(['success' => true, 'data' => $deposits]);
    }

    // ── Admin: POST /api/admin/wallet/deposits/{id}/approve ───────────────────

    public function adminApprove(Request $request, int $id): JsonResponse
    {
        $this->requireAdmin($request);

        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:500'],
        ]);

        $deposit = WalletDeposit::with('user')->findOrFail($id);

        if ($deposit->status !== 'pending') {
            return response()->json(['success' => false, 'message' => "Deposit is already {$deposit->status}."], 422);
        }

        DB::transaction(function () use ($deposit, $validated) {
            $deposit->update([
                'status'      => 'approved',
                'admin_note'  => $validated['admin_note'] ?? null,
                'reviewed_at' => now(),
            ]);

            // Credit the wallet
            $deposit->user->increment('wallet_balance', $deposit->amount);
        });

        $newBalance = (float) $deposit->user->fresh()->wallet_balance;

        // In-app notification
        VaultNotification::create([
            'user_id' => $deposit->user_id,
            'type'    => 'success',
            'title'   => '💰 Wallet Funded Successfully!',
            'body'    => "\${$deposit->amount} has been credited to your GameVault wallet. New balance: \${$newBalance}. " . ($validated['admin_note'] ?? ''),
            'icon'    => 'wallet',
            'amount'  => $deposit->amount,
        ]);

        return response()->json([
            'success'     => true,
            'message'     => "Deposit approved. \${$deposit->amount} credited to {$deposit->user->name}.",
            'new_balance' => $newBalance,
        ]);
    }

    // ── Admin: POST /api/admin/wallet/deposits/{id}/reject ────────────────────

    public function adminReject(Request $request, int $id): JsonResponse
    {
        $this->requireAdmin($request);

        $validated = $request->validate([
            'admin_note' => ['required', 'string', 'max:500'],
        ]);

        $deposit = WalletDeposit::with('user')->findOrFail($id);

        if ($deposit->status !== 'pending') {
            return response()->json(['success' => false, 'message' => "Deposit is already {$deposit->status}."], 422);
        }

        $deposit->update([
            'status'      => 'rejected',
            'admin_note'  => $validated['admin_note'],
            'reviewed_at' => now(),
        ]);

        VaultNotification::create([
            'user_id' => $deposit->user_id,
            'type'    => 'warning',
            'title'   => 'Deposit Could Not Be Verified',
            'body'    => "Your \${$deposit->amount} deposit was not approved. Reason: {$validated['admin_note']}. Please contact support if you believe this is an error.",
            'icon'    => 'alert',
            'amount'  => $deposit->amount,
        ]);

        return response()->json(['success' => true, 'message' => 'Deposit rejected and user notified.']);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private function requireAdmin(Request $request): void
    {
        if (($request->user()->role ?? 'user') !== 'admin') abort(403, 'Admin access required.');
    }

    private function fmtDeposit(WalletDeposit $d): array
    {
        return [
            'id'           => $d->id,
            'amount'       => (float) $d->amount,
            'currency'     => $d->currency,
            'method'       => $d->method,
            'provider'     => $d->provider,
            'reference'    => $d->reference,
            'status'       => $d->status,
            'admin_note'   => $d->admin_note,
            'submitted_at' => $d->submitted_at?->toISOString(),
            'reviewed_at'  => $d->reviewed_at?->toISOString(),
            'created_at'   => $d->created_at->toISOString(),
        ];
    }
}
