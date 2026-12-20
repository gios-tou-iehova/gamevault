<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Investment extends Model
{
    protected $fillable = [
        'user_id',
        'principal',
        'current_balance',
        'target_amount',
        'currency',
        'status',
        'started_at',
        'matures_at',
        'withdrawn_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'principal'       => 'decimal:2',
            'current_balance' => 'decimal:2',
            'target_amount'   => 'decimal:2',
            'started_at'      => 'datetime',
            'matures_at'      => 'datetime',
            'withdrawn_at'    => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function logs(): HasMany
    {
        return $this->hasMany(InvestmentLog::class);
    }

    /** Percentage progress toward target */
    public function progressPercent(): float
    {
        if ((float) $this->target_amount <= 0) return 0;
        return min(100, round(((float) $this->current_balance / (float) $this->target_amount) * 100, 1));
    }
}
