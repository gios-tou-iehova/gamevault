<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Investment;
use App\Models\VaultNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InvestmentController extends Controller
{
    /**
     * GET /api/investments
     * List all investments for the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $investments = $request->user()
            ->investments()
            ->with('logs')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn ($inv) => $this->formatInvestment($inv));

        return response()->json([
            'success' => true,
            'data'    => $investments,
        ]);
    }

    /**
     * POST /api/investments
     * Create a new investment (minimum $100).
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'principal'     => ['required', 'numeric', 'min:100'],
            'target_amount' => ['required', 'numeric', 'min:100'],
        ]);

        $principal    = (float) $validated['principal'];
        $targetAmount = (float) $validated['target_amount'];

        if ($targetAmount <= $principal) {
            return response()->json([
                'success' => false,
                'message' => 'Your target withdrawal amount must be greater than your investment amount.',
            ], 422);
        }

        // Check for an already active investment
        $existing = $request->user()->investments()->where('status', 'active')->first();
        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'You already have an active investment. Please wait for it to complete before starting a new one.',
            ], 409);
        }

        // Check wallet has enough balance
        $user = $request->user();
        if ((float) $user->wallet_balance < $principal) {
            return response()->json([
                'success' => false,
                'message' => "Insufficient wallet balance. Your balance is \${$user->wallet_balance}. Please fund your wallet first.",
            ], 422);
        }

        // Deduct from wallet
        $user->decrement('wallet_balance', $principal);

        $investment = Investment::create([
            'user_id'         => $request->user()->id,
            'principal'       => $principal,
            'current_balance' => $principal,
            'target_amount'   => $targetAmount,
            'currency'        => 'USD',
            'status'          => 'active',
            'started_at'      => now(),
            'matures_at'      => now()->addDays(7),
        ]);

        // In-app notification
        VaultNotification::create([
            'user_id' => $request->user()->id,
            'type'    => 'success',
            'title'   => 'Investment Activated!',
            'body'    => "Your investment of \${$principal} has been activated. Your balance will grow over 7 days until it reaches your target of \${$targetAmount}.",
            'icon'    => 'rocket',
            'amount'  => $principal,
        ]);

        return response()->json([
            'success'    => true,
            'message'    => 'Investment started successfully!',
            'investment' => $this->formatInvestment($investment->fresh('logs')),
        ], 201);
    }

    /**
     * GET /api/investments/{id}
     * Get a single investment with its full log history.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $investment = $request->user()->investments()->with('logs')->findOrFail($id);

        return response()->json([
            'success'    => true,
            'investment' => $this->formatInvestment($investment),
        ]);
    }

    /**
     * POST /api/investments/{id}/withdraw
     * Request a withdrawal when the balance has reached the target.
     */
    public function requestWithdrawal(Request $request, int $id): JsonResponse
    {
        $investment = $request->user()->investments()->where('status', 'active')->findOrFail($id);

        if ((float) $investment->current_balance < (float) $investment->target_amount) {
            return response()->json([
                'success' => false,
                'message' => 'Your balance has not yet reached your target withdrawal amount.',
            ], 422);
        }

        $investment->update(['status' => 'completed']);

        VaultNotification::create([
            'user_id' => $request->user()->id,
            'type'    => 'alert',
            'title'   => 'Withdrawal Requested',
            'body'    => "Your withdrawal request of \${$investment->current_balance} has been submitted and is being processed by the GameVault team.",
            'icon'    => 'money',
            'amount'  => $investment->current_balance,
        ]);

        return response()->json([
            'success'    => true,
            'message'    => 'Withdrawal request submitted. The GameVault team will process it shortly.',
            'investment' => $this->formatInvestment($investment->fresh()),
        ]);
    }

    // ─── Helpers ────────────────────────────────────────────────────────────

    private function formatInvestment(Investment $inv): array
    {
        return [
            'id'              => $inv->id,
            'principal'       => (float) $inv->principal,
            'current_balance' => (float) $inv->current_balance,
            'target_amount'   => (float) $inv->target_amount,
            'currency'        => $inv->currency,
            'status'          => $inv->status,
            'progress'        => $inv->progressPercent(),
            'started_at'      => $inv->started_at?->toISOString(),
            'matures_at'      => $inv->matures_at?->toISOString(),
            'withdrawn_at'    => $inv->withdrawn_at?->toISOString(),
            'days_remaining'  => $inv->matures_at ? max(0, (int) now()->diffInDays($inv->matures_at, false)) : null,
            'logs'            => $inv->relationLoaded('logs')
                ? $inv->logs->map(fn ($l) => [
                    'id'           => $l->id,
                    'amount_added' => (float) $l->amount_added,
                    'balance_after'=> (float) $l->balance_after,
                    'type'         => $l->type,
                    'message'      => $l->message,
                    'created_at'   => $l->created_at->toISOString(),
                ])
                : [],
        ];
    }
}
