<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('promo_investments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->decimal('invested_amount', 10, 2);
            $table->decimal('current_balance', 10, 2);
            $table->decimal('target_withdrawal', 10, 2);
            $table->unsignedInteger('duration_days')->default(7);
            $table->string('status', 40)->default('active');
            $table->timestamp('starts_at');
            $table->timestamp('ends_at');
            $table->timestamp('last_increment_at')->nullable();
            $table->timestamp('withdrawal_requested_at')->nullable();
            $table->string('payout_destination', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('promo_balance_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('promo_investment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('admin_id')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('increment_amount', 10, 2);
            $table->decimal('balance_before', 10, 2);
            $table->decimal('balance_after', 10, 2);
            $table->string('note', 500)->nullable();
            $table->timestamps();
        });

        Schema::create('user_notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 60);
            $table->string('title', 200);
            $table->text('message');
            $table->json('metadata')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_notifications');
        Schema::dropIfExists('promo_balance_logs');
        Schema::dropIfExists('promo_investments');
    }
};
