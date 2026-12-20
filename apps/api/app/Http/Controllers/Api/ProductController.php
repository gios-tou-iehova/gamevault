<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    // GET /api/products
    // Supports product_type, search, category, platform, price filters, and sorting.
    public function index(Request $request): JsonResponse
    {
        $query = Product::where('is_active', true);

        if ($request->filled('product_type')) {
            $type = strtolower((string) $request->input('product_type'));
            if (in_array($type, ['digital', 'physical'], true)) {
                $query->whereRaw('LOWER(product_type) = ?', [$type]);
            }
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $operator = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';

            $query->where(function ($q) use ($search, $operator) {
                $q->where('name', $operator, "%{$search}%")
                    ->orWhere('description', $operator, "%{$search}%")
                    ->orWhere('category', $operator, "%{$search}%")
                    ->orWhere('platform', $operator, "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $category = strtolower(trim((string) $request->input('category')));
            $query->whereRaw('LOWER(category) = ?', [$category]);
        }

        if ($request->filled('platform')) {
            $platform = strtolower(trim((string) $request->input('platform')));
            $query->whereRaw('LOWER(platform) = ?', [$platform]);
        }

        if ($request->filled('min_price') && is_numeric($request->input('min_price'))) {
            $query->where('price', '>=', (float) $request->input('min_price'));
        }

        if ($request->filled('max_price') && is_numeric($request->input('max_price'))) {
            $query->where('price', '<=', (float) $request->input('max_price'));
        }

        $sort = strtolower((string) $request->input('sort', 'newest'));
        match ($sort) {
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            'name_asc' => $query->orderBy('name', 'asc'),
            'name_desc' => $query->orderBy('name', 'desc'),
            'oldest' => $query->oldest(),
            default => $query->latest(),
        };

        $perPage = min(max((int) $request->input('per_page', 24), 1), 200);
        $products = $query->paginate($perPage)->withQueryString();

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }

    // GET /api/products/{slug}
    public function show(string $slug): JsonResponse
    {
        $product = Product::where('slug', $slug)
            ->where('is_active', true)
            ->first();

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }
}
