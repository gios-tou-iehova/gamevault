<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    // GET /api/categories
    // Supports optional marketplace_type filter ('digital' or 'physical').
    public function index(Request $request): JsonResponse
    {
        $query = Category::where('is_active', true);

        if ($request->filled('marketplace_type')) {
            $type = strtolower((string) $request->input('marketplace_type'));
            if (in_array($type, ['digital', 'physical'], true)) {
                $query->where('marketplace_type', $type);
            }
        }

        $categories = $query
            ->orderBy('marketplace_type')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    // GET /api/categories/{slug}
    public function show(string $slug): JsonResponse
    {
        $category = Category::where('slug', $slug)
            ->where('is_active', true)
            ->first();

        if (!$category) {
            return response()->json([
                'success' => false,
                'message' => 'Category not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $category,
        ]);
    }
}
