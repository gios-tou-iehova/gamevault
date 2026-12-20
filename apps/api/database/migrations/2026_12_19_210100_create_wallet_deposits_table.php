<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wallet_deposits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->string('currency', 10)->default('USD');
            $table->string('method', 40);          // gift_card | btc | crypto_wallet
            $table->string('provider', 100)->nullable(); // iTunes, Amazon, Bitcoin, etc.
            $table->string('reference', 255)->nullable(); // card code hash / txid
            $table->string('status', 30)->default('pending'); // pending | approved | rejected
            $table->string('proof_path', 500)->nullable();
            $table->text('admin_note')->nullable();
            $table->timestamp('submitted_at')->useCurrent();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wallet_deposits');
    }
};
