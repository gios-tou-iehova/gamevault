<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;

class VaultKey extends Model
{
    protected $fillable = [
        'product_id',
        'sku',
        'division',
        'platform',
        'region',
        'denomination',
        'encrypted_value',
        'key_hash',
        'status',
        'reserved_for_order_item_id',
        'reserved_at',
        'assigned_to_order_item_id',
        'assigned_at',
        'revoked_by',
        'revoke_reason',
        'revoked_at',
    ];

    protected $hidden = [
        'encrypted_value',
        'key_hash',
    ];

    protected function casts(): array
    {
        return [
            'reserved_at' => 'datetime',
            'assigned_at' => 'datetime',
            'revoked_at' => 'datetime',
        ];
    }

    // -------------------------------------------------------------------------
    // Static helpers
    // -------------------------------------------------------------------------

    /**
     * Store a new key securely. The plaintext is encrypted then discarded.
     * key_hash is HMAC-SHA256 for duplicate-import detection only.
     */
    public static function importPlaintext(string $plaintext, array $attributes = []): static
    {
        return static::create(array_merge($attributes, [
            'encrypted_value' => Crypt::encryptString(trim($plaintext)),
            'key_hash' => hash_hmac('sha256', trim($plaintext), config('app.key')),
        ]));
    }

    /**
     * Check whether a plaintext value is already in the vault.
     */
    public static function plaintextExists(string $plaintext): bool
    {
        $hash = hash_hmac('sha256', trim($plaintext), config('app.key'));
        return static::where('key_hash', $hash)->exists();
    }

    // -------------------------------------------------------------------------
    // Decryption — NEVER call outside of authenticated, audited contexts
    // -------------------------------------------------------------------------

    /**
     * Decrypt and return the raw value. Only call from the reveal endpoint
     * (authenticated + rate-limited + logged). Never return this raw value
     * in a list response.
     */
    public function decrypt(): string
    {
        return Crypt::decryptString($this->encrypted_value);
    }

    /**
     * Return a masked preview: first 4 chars + ****** + last 4 chars.
     * Safe to return in API responses without authentication checks.
     */
    public function masked(): string
    {
        try {
            $plain = $this->decrypt();
        } catch (\Throwable) {
            return '****-****-****';
        }

        $len = mb_strlen($plain);

        if ($len <= 8) {
            return str_repeat('*', $len);
        }

        return mb_substr($plain, 0, 4)
            . str_repeat('*', max(4, $len - 8))
            . mb_substr($plain, -4);
    }

    // -------------------------------------------------------------------------
    // Scopes
    // -------------------------------------------------------------------------

    public function scopeAvailable($query)
    {
        return $query->where('status', 'available');
    }

    public function scopeForSku($query, string $sku)
    {
        return $query->where('sku', $sku);
    }

    // -------------------------------------------------------------------------
    // Relationships
    // -------------------------------------------------------------------------

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function reservedForOrderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class, 'reserved_for_order_item_id');
    }

    public function assignedToOrderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class, 'assigned_to_order_item_id');
    }

    public function revokedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'revoked_by');
    }

    public function deliveryLogs(): HasMany
    {
        return $this->hasMany(DeliveryLog::class);
    }
}
