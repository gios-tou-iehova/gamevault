<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DriverMessage;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\SupportTicket;
use App\Models\UserNotification;
use App\Models\Wishlist;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DashboardController extends Controller
{
    // GET /api/dashboard
    public function overview(Request $request): JsonResponse
    {
        $user = $request->user();

        // Ensure first-time members have a welcome notification in their inbox
        if (!UserNotification::where('user_id', $user->id)->exists()) {
            UserNotification::create([
                'user_id' => $user->id,
                'type' => 'welcome',
                'title' => 'Welcome to your GameVault Member Hub',
                'message' => 'Track orders, reveal digital vault keys, check BTC & Gift Card verifications, manage your wishlist, and contact support from one place.',
            ]);
        }

        $orders = Order::with(['items.product', 'payments'])
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        $totalSpent = $orders
            ->where('payment_status', 'paid')
            ->sum(fn ($o) => (float) $o->total);

        $pendingOrdersCount = $orders
            ->where('payment_status', '!=', 'paid')
            ->count();

        $digitalVaultItems = OrderItem::with(['order', 'product', 'assignedVaultKey'])
            ->whereHas('order', fn ($q) => $q->where('user_id', $user->id))
            ->where(function ($q) {
                $q->where('division', 'NON-VISUAL')
                    ->orWhereHas('product', fn ($p) => $p->where('product_type', 'digital'));
            })
            ->latest()
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'order_number' => $item->order?->order_number,
                    'order_status' => $item->order?->status,
                    'payment_status' => $item->order?->payment_status,
                    'product_name' => $item->product_name,
                    'product_slug' => $item->product?->slug,
                    'product_image' => $item->product?->image_url,
                    'platform' => $item->product?->platform ?? 'Digital',
                    'quantity' => $item->quantity,
                    'subtotal' => (float) $item->subtotal,
                    'fulfillment_status' => $item->fulfillment_status ?? 'pending',
                    'has_key' => $item->assignedVaultKey !== null,
                    'masked_key' => $item->assignedVaultKey ? $item->assignedVaultKey->masked() : null,
                    'intake_details' => $item->intake_details,
                    'created_at' => $item->created_at?->toIso8601String(),
                ];
            });

        $payments = Payment::with('order:id,order_number,status,payment_status')
            ->whereHas('order', fn ($q) => $q->where('user_id', $user->id))
            ->latest()
            ->get([
                'id',
                'order_id',
                'payment_method',
                'status',
                'amount',
                'currency',
                'provider',
                'btc_txid',
                'btc_confirmations',
                'itunes_card_last4',
                'itunes_region',
                'customer_reference',
                'submitted_at',
                'confirmed_at',
                'created_at',
            ]);

        $notifications = UserNotification::where('user_id', $user->id)
            ->latest()
            ->limit(30)
            ->get();

        $unreadCount = UserNotification::where('user_id', $user->id)
            ->whereNull('read_at')
            ->count();

        $wishlist = Wishlist::with('product')
            ->where('user_id', $user->id)
            ->latest()
            ->get()
            ->filter(fn ($w) => $w->product !== null)
            ->values();

        $tickets = SupportTicket::where('user_id', $user->id)
            ->latest()
            ->get();

        // Suggested featured products for empty wishlist quick-save
        $suggestedProducts = Product::where('is_active', true)
            ->latest('id')
            ->limit(6)
            ->get(['id', 'name', 'slug', 'price', 'currency', 'product_type', 'category', 'image_url']);

        $driverMessages = DriverMessage::with('order:id,order_number,status,payment_status')
            ->where('user_id', $user->id)
            ->latest()
            ->limit(50)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'country' => $user->country,
                    'city' => $user->city,
                    'role' => $user->role ?? 'customer',
                    'wallet_balance' => round((float) ($user->wallet_balance ?? 0), 2),
                    'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                    'created_at' => $user->created_at?->toIso8601String(),
                ],
                'stats' => [
                    'total_orders' => $orders->count(),
                    'total_spent' => round($totalSpent, 2),
                    'wallet_balance' => round((float) ($user->wallet_balance ?? 0), 2),
                    'pending_payments' => $pendingOrdersCount,
                    'digital_items' => $digitalVaultItems->count(),
                    'wishlist_count' => $wishlist->count(),
                    'open_tickets' => $tickets->where('status', 'open')->count(),
                    'unread_notifications' => $unreadCount,
                ],
                'orders' => $orders,
                'digital_vault' => $digitalVaultItems,
                'payments' => $payments,
                'notifications' => $notifications,
                'wishlist' => $wishlist,
                'tickets' => $tickets,
                'driver_messages' => $driverMessages,
                'suggested_products' => $suggestedProducts,
            ],
        ]);
    }

    // PATCH /api/dashboard/profile
    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'country' => ['nullable', 'string', 'max:120'],
            'city' => ['nullable', 'string', 'max:120'],
        ]);

        $user = $request->user();
        $user->update($validated);

        UserNotification::create([
            'user_id' => $user->id,
            'type' => 'security',
            'title' => 'Profile details updated',
            'message' => 'Your member profile information was saved successfully.',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully.',
            'user' => $user->fresh(),
        ]);
    }

    // POST /api/dashboard/password
    public function updatePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = $request->user();
        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Your current password is incorrect.',
            ], 422);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        UserNotification::create([
            'user_id' => $user->id,
            'type' => 'security',
            'title' => 'Password changed',
            'message' => 'Your GameVault account password was updated.',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Password updated successfully.',
        ]);
    }

    // POST /api/dashboard/notifications/{id}/read
    public function markNotificationRead(Request $request, int $id): JsonResponse
    {
        $notif = UserNotification::where('user_id', $request->user()->id)
            ->findOrFail($id);

        if (!$notif->read_at) {
            $notif->update(['read_at' => now()]);
        }

        return response()->json([
            'success' => true,
            'data' => $notif,
        ]);
    }

    // POST /api/dashboard/notifications/read-all
    public function markAllNotificationsRead(Request $request): JsonResponse
    {
        UserNotification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read.',
        ]);
    }

    // POST /api/dashboard/wishlist
    public function addToWishlist(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
        ]);

        $item = Wishlist::firstOrCreate([
            'user_id' => $request->user()->id,
            'product_id' => $validated['product_id'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Saved to your wishlist.',
            'data' => $item->load('product'),
        ], 201);
    }

    // DELETE /api/dashboard/wishlist/{productId}
    public function removeFromWishlist(Request $request, int $productId): JsonResponse
    {
        Wishlist::where('user_id', $request->user()->id)
            ->where('product_id', $productId)
            ->delete();

        return response()->json([
            'success' => true,
            'message' => 'Removed from wishlist.',
        ]);
    }

    // POST /api/dashboard/support
    public function createTicket(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_number' => ['nullable', 'string', 'max:64'],
            'category' => ['required', 'string', 'in:order,payment,digital_key,shipping,account,general'],
            'subject' => ['required', 'string', 'min:4', 'max:200'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $ticket = SupportTicket::create([
            'ticket_number' => 'TKT-' . strtoupper(Str::random(8)),
            'user_id' => $request->user()->id,
            'order_number' => !empty($validated['order_number']) ? $validated['order_number'] : null,
            'category' => $validated['category'],
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'status' => 'open',
        ]);

        UserNotification::create([
            'user_id' => $request->user()->id,
            'type' => 'support',
            'title' => "Support Ticket Opened ({$ticket->ticket_number})",
            'message' => "We received your ticket: \"{$ticket->subject}\". Our team will respond shortly.",
            'metadata' => ['ticket_number' => $ticket->ticket_number],
        ]);

        return response()->json([
            'success' => true,
            'message' => "Support ticket {$ticket->ticket_number} created.",
            'data' => $ticket,
        ], 201);
    }

    // POST /api/dashboard/driver-messages
    public function sendDriverMessage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_id' => ['required', 'integer', 'exists:orders,id'],
            'message' => ['required', 'string', 'min:2', 'max:1000'],
        ]);

        $order = Order::where('id', $validated['order_id'])
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $msg = DriverMessage::create([
            'order_id' => $order->id,
            'user_id' => $request->user()->id,
            'sender_role' => 'user',
            'message' => trim($validated['message']),
            'is_approved' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Message sent to dispatch for driver approval.',
            'data' => $msg->load('order:id,order_number,status,payment_status'),
        ], 201);
    }
}
