<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();

            // Basic product information
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('sku')->nullable()->unique();
            $table->text('description')->nullable();

            // Product classification
            $table->string('category');
            $table->string('product_type');
            $table->string('platform')->nullable();

            // Pricing
            $table->decimal('price', 12, 2);
            $table->char('currency', 3)->default('USD');

            // Inventory and product display
            $table->integer('stock')->nullable();
            $table->string('image_url')->nullable();
            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->index(['category', 'is_active']);
            $table->index(['platform', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
