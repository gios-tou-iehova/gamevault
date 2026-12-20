<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class DeliveryLog extends Model
{
    protected $fillable = [
        'order_id',
        'order_item_id',
        'vault_key_id',
        'attempt_type',
        'idempotency_key',
        'status',
        'provider_message_id',
        'failure_reason',
        'attempt_number',
        'next_retry_at',
        'claim_ip',
        'claim_device_fingerprint',
        'actor_id',
        'metadata',
    ];

    protected function casts(): array
    {
        return [
            'next_retry_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    // -------------------------------------------------------------------------
    // Idempotency
    // -------------------------------------------------------------------------

    /**
     * Build a deterministic idempotency key for a given order item + attempt type.
     * This prevents the same delivery event from being logged or dispatched twice.
     */
    public static function buildIdempotencyKey(int $orderItemId, string $attemptType): string
    {
        return hash('sha256', "order_item:{$orderItemId}:attempt:{$attemptType}");
    }

    /**
     * Return true if this (orderItemId, attemptType) combination has already
     * been processed successfully. Used as the idempotency gate in the job.
     */
    public static function alreadyDispatched(int $orderItemId, string $attemptType): bool
    {
        $key = static::buildIdempotencyKey($orderItemId, $attemptType);

        return static::where('idempotency_key', $key)
            ->where('status', 'sent')
            ->exists();
    }

    /**
     * Compute exponential back-off delay in seconds for a given attempt number.
     * Attempt 1 → 30s, 2 → 60s, 3 → 120s, 4 → 240s … capped at 3600s (1hr).
     */
    public static function backoffSeconds(int $attempt): int
    {
        return (int) min(30 * (2 ** ($attempt - 1)), 3600);
    }

    // -------------------------------------------------------------------------
    // Relationships
    // -------------------------------------------------------------------------

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    public function vaultKey(): BelongsTo
    {
        return $this->belongsTo(VaultKey::class);
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}
