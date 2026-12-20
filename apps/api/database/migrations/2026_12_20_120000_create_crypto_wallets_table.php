<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('crypto_wallets')) {
            Schema::create('crypto_wallets', function (Blueprint $table) {
                $table->id();
                $table->string('symbol', 16)->unique();
                $table->string('name', 64);
                $table->string('network', 80);
                $table->string('address', 160);
                $table->boolean('is_active')->default(true);
                $table->unsignedSmallInteger('sort_order')->default(0);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('crypto_wallets');
    }
};
