<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\BalanceIncreasedMail;
use App\Models\Investment;
use App\Models\InvestmentLog;
use App\Models\User;
use App\Models\VaultNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class AdminInvestmentController extends Controller
{
    /**
     * GET /api/admin/investments
     * List every investment across all users (admin only).
     */
    public function index(Request $request): JsonResponse
    {
        $this->requireAdmin($request);

        $status = $request->query('status', '');

        $query = Investment::with('user')
            ->orderByDesc('created_at');

        if ($status) {
            $query->where('status', $status);
        }

        $investments = $query->get()->map(fn ($inv) => [
            'id'              => $inv->id,
            'user'            => [
                'id'    => $inv->user->id,
                'name'  => $inv->user->name,
                'email' => $inv->user->email,
            ],
            'principal'       => (float) $inv->principal,
            'current_balance' => (float) $inv->current_balance,
            'target_amount'   => (float) $inv->target_amount,
            'currency'        => $inv->currency,
            'status'          => $inv->status,
            'progress'        => $inv->progressPercent(),
            'started_at'      => $inv->started_at?->toISOString(),
            'matures_at'      => $inv->matures_at?->toISOString(),
            'days_remaining'  => $inv->matures_at
                ? max(0, (int) now()->diffInDays($inv->matures_at, false))
                : null,
            'created_at'      => $inv->created_at->toISOString(),
        ]);

        return response()->json([
            'success' => true,
            'data'    => $investments,
            'total'   => $investments->count(),
        ]);
    }

    /**
     * POST /api/admin/investments/{id}/increase-balance
     * Increase the balance of a specific investment (admin only).
     * Body: { "amount": 25.00, "message": "Day 2 growth" }
     */
    public function increaseBalance(Request $request, int $id): JsonResponse
    {
        $this->requireAdmin($request);

        $validated = $request->validate([
            'amount'  => ['required', 'numeric', 'min:0.01'],
            'message' => ['nullable', 'string', 'max:500'],
        ]);

        $investment = Investment::with('user')->findOrFail($id);

        if ($investment->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => "Cannot increase balance of an investment with status '{$investment->status}'.",
            ], 422);
        }

        $addedAmount    = (float) $validated['amount'];
        $adminMessage   = $validated['message'] ?? 'Your GameVault investment balance has been increased.';
        $previousBalance = (float) $investment->current_balance;
        $newBalance      = $previousBalance + $addedAmount;

        // Update the investment balance
        $investment->update(['current_balance' => $newBalance]);

        // Write to log
        InvestmentLog::create([
            'investment_id' => $investment->id,
            'user_id'       => $investment->user_id,
            'amount_added'  => $addedAmount,
            'balance_after' => $newBalance,
            'type'          => 'balance_increase',
            'message'       => $adminMessage,
        ]);

        // In-app notification for the user
        VaultNotification::create([
            'user_id' => $investment->user_id,
            'type'    => 'success',
            'title'   => 'Your Investment Balance Increased! 🎉',
            'body'    => "+\${$addedAmount} has been added to your investment. New balance: \${$newBalance}. {$adminMessage}",
            'icon'    => 'trending_up',
            'amount'  => $addedAmount,
        ]);

        // Email notification
        $this->sendBalanceEmail($investment->user, $investment, $addedAmount, $newBalance, $adminMessage);

        // Auto-mark completed if target reached
        if ($newBalance >= (float) $investment->target_amount) {
            $investment->update(['status' => 'completed']);

            VaultNotification::create([
                'user_id' => $investment->user_id,
                'type'    => 'alert',
                'title'   => '🏆 Target Reached — Ready to Withdraw!',
                'body'    => "Your investment balance of \${$newBalance} has reached your target of \${$investment->target_amount}. You can now request a withdrawal.",
                'icon'    => 'trophy',
                'amount'  => $newBalance,
            ]);
        }

        return response()->json([
            'success'          => true,
            'message'          => "Balance increased by \${$addedAmount}. New balance: \${$newBalance}.",
            'previous_balance' => $previousBalance,
            'new_balance'      => $newBalance,
            'amount_added'     => $addedAmount,
            'investment_status'=> $investment->fresh()->status,
        ]);
    }

    /**
     * GET /api/admin/investments/{id}
     * Full detail for one investment including all logs.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $this->requireAdmin($request);

        $investment = Investment::with(['user', 'logs'])->findOrFail($id);

        return response()->json([
            'success'    => true,
            'investment' => [
                'id'              => $investment->id,
                'user'            => [
                    'id'    => $investment->user->id,
                    'name'  => $investment->user->name,
                    'email' => $investment->user->email,
                ],
                'principal'       => (float) $investment->principal,
                'current_balance' => (float) $investment->current_balance,
                'target_amount'   => (float) $investment->target_amount,
                'status'          => $investment->status,
                'progress'        => $investment->progressPercent(),
                'started_at'      => $investment->started_at?->toISOString(),
                'matures_at'      => $investment->matures_at?->toISOString(),
                'logs'            => $investment->logs->map(fn ($l) => [
                    'id'            => $l->id,
                    'amount_added'  => (float) $l->amount_added,
                    'balance_after' => (float) $l->balance_after,
                    'type'          => $l->type,
                    'message'       => $l->message,
                    'created_at'    => $l->created_at->toISOString(),
                ]),
            ],
        ]);
    }

    // ─── Helpers ────────────────────────────────────────────────────────────

    private function requireAdmin(Request $request): void
    {
        $user = $request->user();
        if (!$user || ($user->role ?? 'user') !== 'admin') {
            abort(403, 'Admin access required.');
        }
    }

    private function sendBalanceEmail(
        User $user,
        Investment $investment,
        float $addedAmount,
        float $newBalance,
        string $message
    ): void {
        try {
            Mail::to($user->email)->send(
                new BalanceIncreasedMail($user, $investment, $addedAmount, $newBalance, $message)
            );
        } catch (\Throwable $e) {
            Log::error('BalanceIncreasedMail failed', [
                'user_id' => $user->id,
                'error'   => $e->getMessage(),
            ]);
        }
    }
}
