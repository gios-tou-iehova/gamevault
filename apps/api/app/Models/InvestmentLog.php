<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InvestmentLog extends Model
{
    protected $fillable = [
        'investment_id',
        'user_id',
        'amount_added',
        'balance_after',
        'type',
        'message',
    ];

    protected function casts(): array
    {
        return [
            'amount_added'  => 'decimal:2',
            'balance_after' => 'decimal:2',
        ];
    }

    public function investment(): BelongsTo
    {
        return $this->belongsTo(Investment::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
