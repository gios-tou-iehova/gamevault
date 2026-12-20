<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            // division: NON-VISUAL (digital) or VISUAL (physical)
            $table->string('division')->default('NON-VISUAL')->after('subtotal');

            // fulfilment_status tracks the per-line-item delivery lifecycle.
            // Values: pending | pending_verification | allocated | dispatched | delivered | failed
            $table->string('fulfillment_status')->default('pending')->after('division');

            // For high-risk manual-review SKUs (GV-0101,0102,0107,0109,0111)
            $table->boolean('requires_manual_review')->default(false)->after('fulfillment_status');

            $table->timestamp('fulfilled_at')->nullable()->after('requires_manual_review');

            $table->index(['fulfillment_status']);
            $table->index(['division', 'fulfillment_status']);
        });
    }

    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropIndex(['fulfillment_status']);
            $table->dropIndex(['division', 'fulfillment_status']);
            $table->dropColumn([
                'division',
                'fulfillment_status',
                'requires_manual_review',
                'fulfilled_at',
            ]);
        });
    }
};
