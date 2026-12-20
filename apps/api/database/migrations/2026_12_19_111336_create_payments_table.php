<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('order_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->string('payment_method');
            // crypto or gift_card_manual

            $table->string('status')->default('pending');
            // pending, awaiting_payment, submitted, under_review,
            // confirmed, rejected, expired, failed

            $table->decimal('amount', 12, 2);
            $table->char('currency', 3);

            // External processor information
            $table->string('provider')->nullable();
            $table->string('provider_reference')->nullable()->unique();

            // Customer payment evidence, never a redeemable code
            $table->string('proof_path')->nullable();
            $table->string('customer_reference')->nullable();

            // Administrator review
            $table->foreignId('reviewed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->text('review_note')->nullable();

            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamp('confirmed_at')->nullable();

            // Safe additional processor information only.
            $table->json('metadata')->nullable();

            $table->timestamps();

            $table->index(['order_id', 'status']);
            $table->index(['payment_method', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
