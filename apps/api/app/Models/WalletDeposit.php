<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WalletDeposit extends Model
{
    protected $fillable = [
        'user_id', 'amount', 'currency', 'method',
        'provider', 'reference', 'status',
        'proof_path', 'admin_note', 'submitted_at', 'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'amount'       => 'decimal:2',
            'submitted_at' => 'datetime',
            'reviewed_at'  => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
