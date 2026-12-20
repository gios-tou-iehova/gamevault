<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable = [
        'order_id',
        'payment_method',
        'status',
        'amount',
        'currency',
        'provider',
        'provider_reference',
        'btc_txid',
        'btc_wallet_address',
        'btc_amount_sats',
        'btc_confirmations',
        'itunes_card_hash',
        'itunes_card_last4',
        'itunes_denomination',
        'itunes_region',
        'proof_path',
        'customer_reference',
        'reviewed_by',
        'review_note',
        'submitted_at',
        'reviewed_at',
        'confirmed_at',
        'metadata',
        'verification_checks',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'btc_amount_sats' => 'integer',
            'btc_confirmations' => 'integer',
            'itunes_denomination' => 'decimal:2',
            'metadata' => 'array',
            'verification_checks' => 'array',
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
            'confirmed_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
