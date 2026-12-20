<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    // POST /api/checkout
    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $order = DB::transaction(function () use ($request, $validated) {
            $cartItems = CartItem::where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->get();

            if ($cartItems->isEmpty()) {
                abort(422, 'Your shopping cart is empty.');
            }

            $orderItems = [];
            $subtotalCents = 0;
            $currency = null;

            foreach ($cartItems as $cartItem) {
                $product = Product::where('id', $cartItem->product_id)
                    ->lockForUpdate()
                    ->first();

                if (!$product || !$product->is_active) {
                    abort(422, 'A product in your cart is no longer available.');
                }

                if (
                    $product->stock !== null &&
                    $cartItem->quantity > $product->stock
                ) {
                    abort(422, 'Insufficient stock for ' . $product->name);
                }

                if ($currency !== null && $currency !== $product->currency) {
                    abort(422, 'Your cart contains different currencies. Please separate these purchases.');
                }

                $currency = $product->currency;

                $unitPriceCents = (int) round((float) $product->price * 100);
                $itemSubtotalCents = $unitPriceCents * $cartItem->quantity;

                $subtotalCents += $itemSubtotalCents;

                $orderItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit_price' => number_format($unitPriceCents / 100, 2, '.', ''),
                    'quantity' => $cartItem->quantity,
                    'subtotal' => number_format($itemSubtotalCents / 100, 2, '.', ''),
                    'intake_details' => $cartItem->intake_details,
                    'division' => strtoupper((string) $product->product_type) === 'PHYSICAL' ? 'VISUAL' : 'NON-VISUAL',
                ];

                // Reduce stock only for products with managed inventory.
                if ($product->stock !== null) {
                    $product->decrement('stock', $cartItem->quantity);
                }
            }

            $total = number_format($subtotalCents / 100, 2, '.', '');

            $order = Order::create([
                'order_number' => 'GV-' . strtoupper(Str::random(12)),
                'user_id' => $request->user()->id,
                'subtotal' => $total,
                'total' => $total,
                'currency' => $currency,
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'customer_note' => $validated['customer_note'] ?? null,
            ]);

            foreach ($orderItems as $item) {
                $order->items()->create($item);
            }

            CartItem::where('user_id', $request->user()->id)->delete();

            return $order->load('items');
        });

        return response()->json([
            'success' => true,
            'message' => 'Your order has been created.',
            'data' => $order,
        ], 201);
    }

    // POST /api/orders/direct
    // Create an order immediately after the user fills in item-specific intake details.
    public function directPurchase(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:20'],
            'intake_details' => ['required', 'array', 'min:1'],
            'customer_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $order = DB::transaction(function () use ($request, $validated) {
            $product = Product::where('id', $validated['product_id'])
                ->lockForUpdate()
                ->first();

            if (!$product || !$product->is_active) {
                abort(422, 'This product is no longer available.');
            }

            if ($product->stock !== null && $validated['quantity'] > $product->stock) {
                abort(422, 'Insufficient stock for ' . $product->name);
            }

            $unitPriceCents = (int) round((float) $product->price * 100);
            $subtotalCents = $unitPriceCents * $validated['quantity'];
            $total = number_format($subtotalCents / 100, 2, '.', '');

            if ($product->stock !== null) {
                $product->decrement('stock', $validated['quantity']);
            }

            $order = Order::create([
                'order_number' => 'GV-' . strtoupper(Str::random(12)),
                'user_id' => $request->user()->id,
                'subtotal' => $total,
                'total' => $total,
                'currency' => $product->currency ?? 'USD',
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'customer_note' => $validated['customer_note'] ?? null,
            ]);

            $order->items()->create([
                'product_id' => $product->id,
                'product_name' => $product->name,
                'unit_price' => number_format($unitPriceCents / 100, 2, '.', ''),
                'quantity' => $validated['quantity'],
                'subtotal' => $total,
                'intake_details' => $validated['intake_details'],
                'division' => strtoupper((string) $product->product_type) === 'PHYSICAL' ? 'VISUAL' : 'NON-VISUAL',
            ]);

            return $order->load('items');
        });

        return response()->json([
            'success' => true,
            'message' => 'Item details locked in. Proceed to BTC or iTunes payment.',
            'data' => $order,
        ], 201);
    }

    // GET /api/orders
    public function index(Request $request): JsonResponse
    {
        $orders = Order::with('items.product')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    // GET /api/orders/{orderNumber}
    public function show(Request $request, string $orderNumber): JsonResponse
    {
        $order = Order::with('items.product')
            ->where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $order,
        ]);
    }
}
