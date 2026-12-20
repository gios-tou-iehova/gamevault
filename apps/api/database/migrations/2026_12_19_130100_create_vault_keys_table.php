<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * vault_keys stores encrypted digital delivery codes.
     *
     * - The raw key value is NEVER stored in plaintext.
     * - encrypted_value holds the AES-256-CBC ciphertext produced by
     *   Laravel's Crypt::encryptString(), keyed from APP_KEY.
     * - key_hash is a one-way HMAC-SHA256 of the plaintext used only for
     *   duplicate-import detection; it cannot be reversed to the plaintext.
     * - raw plaintext is never logged, never returned unauthenticated.
     */
    public function up(): void
    {
        Schema::create('vault_keys', function (Blueprint $table) {
            $table->id();

            $table->foreignId('product_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            // Human SKU reference (e.g. GV-0101)
            $table->string('sku')->nullable()->index();

            // NON-VISUAL or VISUAL
            $table->string('division')->default('NON-VISUAL');

            // e.g. PC, PlayStation, Xbox, Nintendo, Mobile
            $table->string('platform')->nullable();

            // e.g. US, EU, GLOBAL
            $table->string('region')->nullable();

            // For gift cards / top-ups: denomination in original currency
            $table->string('denomination')->nullable();

            // Encrypted at rest using Laravel Crypt (AES-256-CBC, APP_KEY)
            $table->text('encrypted_value');

            // HMAC-SHA256 of plaintext — used for duplicate detection only
            $table->string('key_hash')->unique();

            // available | reserved | assigned | revoked
            $table->string('status')->default('available');

            // Set when status transitions to reserved (checkout hold)
            $table->foreignId('reserved_for_order_item_id')
                ->nullable()
                ->constrained('order_items')
                ->nullOnDelete();

            $table->timestamp('reserved_at')->nullable();

            // Set when status transitions to assigned (confirmed delivery)
            $table->foreignId('assigned_to_order_item_id')
                ->nullable()
                ->constrained('order_items')
                ->nullOnDelete();

            $table->timestamp('assigned_at')->nullable();

            // Admin who revoked this key (audit)
            $table->foreignId('revoked_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->text('revoke_reason')->nullable();
            $table->timestamp('revoked_at')->nullable();

            $table->timestamps();

            $table->index(['status', 'sku']);
            $table->index(['status', 'platform', 'region']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vault_keys');
    }
};
