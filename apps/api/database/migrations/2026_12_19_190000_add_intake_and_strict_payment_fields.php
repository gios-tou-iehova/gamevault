<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cart_items', function (Blueprint $table) {
            $table->json('intake_details')->nullable()->after('quantity');
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->json('intake_details')->nullable()->after('subtotal');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->string('btc_txid', 64)->nullable()->unique()->after('provider_reference');
            $table->string('btc_wallet_address', 120)->nullable()->after('btc_txid');
            $table->bigInteger('btc_amount_sats')->nullable()->after('btc_wallet_address');
            $table->integer('btc_confirmations')->nullable()->after('btc_amount_sats');
            $table->string('itunes_card_hash', 64)->nullable()->unique()->after('btc_confirmations');
            $table->string('itunes_card_last4', 8)->nullable()->after('itunes_card_hash');
            $table->decimal('itunes_denomination', 10, 2)->nullable()->after('itunes_card_last4');
            $table->string('itunes_region', 16)->nullable()->after('itunes_denomination');
            $table->json('verification_checks')->nullable()->after('metadata');
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropUnique(['btc_txid']);
            $table->dropUnique(['itunes_card_hash']);
            $table->dropColumn([
                'btc_txid',
                'btc_wallet_address',
                'btc_amount_sats',
                'btc_confirmations',
                'itunes_card_hash',
                'itunes_card_last4',
                'itunes_denomination',
                'itunes_region',
                'verification_checks',
            ]);
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn('intake_details');
        });

        Schema::table('cart_items', function (Blueprint $table) {
            $table->dropColumn('intake_details');
        });
    }
};
