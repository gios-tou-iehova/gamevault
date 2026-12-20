<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\BalanceCreditedMail;
use App\Models\DriverMessage;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\SupportTicket;
use App\Models\User;
use App\Models\UserNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class AdminDashboardController extends Controller
{
    private function authorizeAdmin(Request $request): void
    {
        abort_unless(
            $request->user()?->role === 'admin',
            403,
            'Administrator access required.'
        );
    }

    // GET /api/admin/overview
    public function overview(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $users = User::query()
            ->latest()
            ->get(['id', 'name', 'email', 'country', 'city', 'role', 'wallet_balance', 'email_verified_at', 'created_at']);

        $orders = Order::with(['user:id,name,email', 'items.product:id,name,slug,image_url'])
            ->latest()
            ->limit(60)
            ->get();

        $payments = Payment::with(['order.user:id,name,email', 'order.items.product:id,name,image_url'])
            ->latest()
            ->limit(60)
            ->get();

        $driverMessages = DriverMessage::with(['user:id,name,email', 'order:id,order_number,status,payment_status'])
            ->latest()
            ->limit(80)
            ->get();

        $tickets = SupportTicket::with('user:id,name,email')
            ->latest()
            ->limit(60)
            ->get();

        $products = Product::query()
            ->latest('id')
            ->limit(80)
            ->get(['id', 'sku', 'name', 'slug', 'category', 'product_type', 'platform', 'price', 'currency', 'stock', 'image_url', 'is_active']);

        $paidRevenue = (float) Order::where('payment_status', 'paid')->sum('total');
        $pendingPaymentsCount = Payment::whereIn('status', ['submitted', 'under_review', 'awaiting_confirmations'])->count();
        $unapprovedDriverMsgs = DriverMessage::where('sender_role', 'user')->where('is_approved', false)->count();
        $openTicketsCount = SupportTicket::where('status', '!=', 'resolved')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'total_users' => User::count(),
                    'total_orders' => Order::count(),
                    'paid_revenue' => round($paidRevenue, 2),
                    'pending_payments' => $pendingPaymentsCount,
                    'unapproved_driver_messages' => $unapprovedDriverMsgs,
                    'open_tickets' => $openTicketsCount,
                    'total_products' => Product::count(),
                ],
                'users' => $users,
                'orders' => $orders,
                'payments' => $payments,
                'driver_messages' => $driverMessages,
                'tickets' => $tickets,
                'products' => $products,
            ],
        ]);
    }

    // POST /api/admin/users/{id}/credit
    public function creditUser(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:1', 'max:1000000'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        $user = User::findOrFail($id);
        $amount = round((float) $validated['amount'], 2);
        $note = trim((string) ($validated['note'] ?? 'Admin Account Credit')) ?: 'Admin Account Credit';

        $newBalance = round(((float) ($user->wallet_balance ?? 0)) + $amount, 2);
        $user->update(['wallet_balance' => $newBalance]);

        UserNotification::create([
            'user_id' => $user->id,
            'type' => 'balance_credited',
            'title' => 'Account Credited: +$' . number_format($amount, 2),
            'message' => "Administration added \$" . number_format($amount, 2) . " USD to your GameVault balance ({$note}). New balance: \$" . number_format($newBalance, 2) . " USD.",
        ]);

        try {
            Mail::to($user->email)->send(new BalanceCreditedMail($user, $amount, $newBalance, $note));
        } catch (\Throwable $e) {
            Log::warning('BalanceCreditedMail failed', [
                'email' => $user->email,
                'error' => $e->getMessage(),
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => "Credited \${$amount} to {$user->name}. New balance: \${$newBalance}.",
            'user' => $user->fresh(),
        ]);
    }

    // PATCH /api/admin/users/{id}/role
    public function updateUserRole(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'role' => ['sometimes', 'in:admin,customer'],
            'verify_email' => ['sometimes', 'boolean'],
        ]);

        $user = User::findOrFail($id);

        if (isset($validated['role'])) {
            $user->role = $validated['role'];
        }
        if (!empty($validated['verify_email']) && !$user->email_verified_at) {
            $user->email_verified_at = now();
        }
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'User account updated.',
            'user' => $user,
        ]);
    }

    // PATCH /api/admin/orders/{id}/status
    public function updateOrderStatus(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'status' => ['required', 'in:pending,processing,shipped,delivered,cancelled'],
            'payment_status' => ['sometimes', 'in:unpaid,paid,refunded'],
        ]);

        $order = Order::with('user')->findOrFail($id);
        $order->status = $validated['status'];
        if (isset($validated['payment_status'])) {
            $order->payment_status = $validated['payment_status'];
        }
        $order->save();

        if ($order->user) {
            UserNotification::create([
                'user_id' => $order->user->id,
                'type' => 'order_update',
                'title' => "Order {$order->order_number} Updated: " . strtoupper($order->status),
                'message' => "Your order status is now {$order->status} (payment: {$order->payment_status}).",
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => "Order {$order->order_number} updated to {$order->status}.",
            'data' => $order,
        ]);
    }

    // POST /api/admin/driver-messages/{id}/approve
    public function approveDriverMessage(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $msg = DriverMessage::with(['user', 'order'])->findOrFail($id);
        $msg->update([
            'is_approved' => true,
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
        ]);

        if ($msg->user) {
            UserNotification::create([
                'user_id' => $msg->user->id,
                'type' => 'driver_message_approved',
                'title' => "Driver Received Your Message ({$msg->order?->order_number})",
                'message' => "Dispatch approved and forwarded your delivery note to your driver.",
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Driver message approved and forwarded.',
            'data' => $msg,
        ]);
    }

    // POST /api/admin/driver-messages/reply
    public function replyDriverMessage(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'order_id' => ['required', 'integer', 'exists:orders,id'],
            'message' => ['required', 'string', 'min:2', 'max:1000'],
        ]);

        $order = Order::with('user')->findOrFail($validated['order_id']);

        $reply = DriverMessage::create([
            'order_id' => $order->id,
            'user_id' => $order->user_id,
            'sender_role' => 'admin',
            'message' => trim($validated['message']),
            'is_approved' => true,
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
        ]);

        if ($order->user) {
            UserNotification::create([
                'user_id' => $order->user->id,
                'type' => 'driver_reply',
                'title' => "Message from Your Driver ({$order->order_number})",
                'message' => trim($validated['message']),
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Driver reply sent to customer.',
            'data' => $reply,
        ], 201);
    }

    // POST /api/admin/tickets/{id}/reply
    public function replyTicket(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'admin_reply' => ['required', 'string', 'min:2', 'max:2000'],
            'status' => ['sometimes', 'in:open,in_progress,resolved'],
        ]);

        $ticket = SupportTicket::with('user')->findOrFail($id);
        $ticket->update([
            'admin_reply' => trim($validated['admin_reply']),
            'status' => $validated['status'] ?? 'resolved',
        ]);

        if ($ticket->user) {
            UserNotification::create([
                'user_id' => $ticket->user->id,
                'type' => 'support_reply',
                'title' => "Support Reply on {$ticket->ticket_number}",
                'message' => trim($validated['admin_reply']),
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Support reply sent.',
            'data' => $ticket,
        ]);
    }

    // PATCH /api/admin/products/{id}
    public function updateProduct(Request $request, int $id): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'price' => ['sometimes', 'numeric', 'min:1'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $product = Product::findOrFail($id);
        $product->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Product updated.',
            'data' => $product,
        ]);
    }
}
