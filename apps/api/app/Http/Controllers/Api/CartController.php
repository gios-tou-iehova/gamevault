<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    // GET /api/cart
    public function index(Request $request): JsonResponse
    {
        $items = CartItem::with('product')
            ->where('user_id', $request->user()->id)
            ->get();

        $total = $items->sum(
            fn ($item) => (float) $item->product->price * $item->quantity
        );

        return response()->json([
            'success' => true,
            'data' => $items,
            'total' => round($total, 2),
            'currency' => 'USD',
        ]);
    }

    // POST /api/cart
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'intake_details' => ['nullable', 'array'],
        ]);

        $product = Product::where('id', $validated['product_id'])
            ->where('is_active', true)
            ->first();

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product is unavailable.',
            ], 404);
        }

        $item = CartItem::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->first();

        $newQuantity = ($item?->quantity ?? 0) + $validated['quantity'];

        if ($product->stock !== null && $newQuantity > $product->stock) {
            return response()->json([
                'success' => false,
                'message' => 'Not enough stock available.',
            ], 422);
        }

        $item = CartItem::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'product_id' => $product->id,
            ],
            [
                'quantity' => $newQuantity,
                'intake_details' => $validated['intake_details'] ?? $item?->intake_details,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart.',
            'data' => $item->load('product'),
        ], 201);
    }

    // PATCH /api/cart/{id}
    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
        ]);

        $item = CartItem::with('product')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        if (
            $item->product->stock !== null &&
            $validated['quantity'] > $item->product->stock
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Not enough stock available.',
            ], 422);
        }

        $item->update([
            'quantity' => $validated['quantity'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Cart updated.',
            'data' => $item->fresh()->load('product'),
        ]);
    }

    // DELETE /api/cart/{id}
    public function destroy(Request $request, int $id): JsonResponse
    {
        $item = CartItem::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Item removed from cart.',
        ]);
    }
}
