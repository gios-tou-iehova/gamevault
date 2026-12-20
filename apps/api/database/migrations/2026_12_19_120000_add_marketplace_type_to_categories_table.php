<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->string('marketplace_type')->default('digital')->after('slug');
            $table->index(['marketplace_type', 'is_active', 'sort_order'], 'categories_marketplace_active_sort_idx');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->index(['product_type', 'is_active'], 'products_type_active_idx');
        });
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropIndex('categories_marketplace_active_sort_idx');
            $table->dropColumn('marketplace_type');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex('products_type_active_idx');
        });
    }
};
