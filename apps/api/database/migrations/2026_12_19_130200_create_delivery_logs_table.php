<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * delivery_logs is the immutable audit trail for every fulfillment event.
     *
     * - idempotency_key (order_item_id + attempt_type) prevents duplicate
     *   dispatches even if the job is retried after partial failure.
     * - provider_message_id is the email provider's message ID for tracing.
     * - claim_ip and claim_device_fingerprint are recorded when a customer
     *   reveals a key (never at dispatch time).
     */
    public function up(): void
    {
        Schema::create('delivery_logs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('order_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('order_item_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('vault_key_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            // Unique per (order_item_id, attempt_type) — idempotency gate
            // attempt_type: initial_dispatch | resend | reissue | reveal | admin_reissue
            $table->string('attempt_type');
            $table->string('idempotency_key')->unique();

            // sent | failed | pending | revealed | reissued | revoked
            $table->string('status')->default('pending');

            // Email provider message ID for delivery tracing
            $table->string('provider_message_id')->nullable();

            // Failure detail for retry/alert
            $table->text('failure_reason')->nullable();

            // Attempt counters for exponential backoff
            $table->unsignedSmallInteger('attempt_number')->default(1);
            $table->timestamp('next_retry_at')->nullable();

            // Recorded only on key-reveal events (not on dispatch)
            $table->string('claim_ip', 45)->nullable();
            $table->string('claim_device_fingerprint')->nullable();

            // Actor (null = system, set = admin override)
            $table->foreignId('actor_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->json('metadata')->nullable();

            $table->timestamps();

            $table->index(['order_id', 'order_item_id']);
            $table->index(['order_item_id', 'attempt_type']);
            $table->index(['status', 'next_retry_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('delivery_logs');
    }
};
