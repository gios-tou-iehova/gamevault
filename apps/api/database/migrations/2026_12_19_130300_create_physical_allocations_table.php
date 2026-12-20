<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * physical_allocations tracks VISUAL (physical) order item dispatch.
     *
     * - One row per order_item for physical products.
     * - edition_number supports numbered/limited edition physical items.
     * - Shipping address is stored as an encrypted JSON blob; raw PII is
     *   never stored in plaintext columns.
     */
    public function up(): void
    {
        Schema::create('physical_allocations', function (Blueprint $table) {
            $table->id();

            $table->foreignId('order_item_id')
                ->unique()
                ->constrained()
                ->cascadeOnDelete();

            // Limited/numbered edition support
            $table->string('edition_number')->nullable();

            // Carrier name (e.g. DHL, FedEx, UPS, USPS)
            $table->string('carrier')->nullable();

            $table->string('tracking_number')->nullable();
            $table->string('tracking_url')->nullable();

            // Encrypted shipping address (JSON) — never stored in plaintext
            $table->text('encrypted_address')->nullable();

            // Set when customer has confirmed delivery address is correct
            $table->timestamp('address_confirmed_at')->nullable();

            // pending_pick | picked | packed | dispatched | in_transit | delivered | returned
            $table->string('dispatch_status')->default('pending_pick');

            $table->timestamp('dispatched_at')->nullable();
            $table->timestamp('delivered_at')->nullable();

            // Admin who processed this physical allocation
            $table->foreignId('processed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->text('warehouse_note')->nullable();

            $table->timestamps();

            $table->index(['dispatch_status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('physical_allocations');
    }
};
