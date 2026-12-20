<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Crypt;

class PhysicalAllocation extends Model
{
    protected $fillable = [
        'order_item_id',
        'edition_number',
        'carrier',
        'tracking_number',
        'tracking_url',
        'encrypted_address',
        'address_confirmed_at',
        'dispatch_status',
        'dispatched_at',
        'delivered_at',
        'processed_by',
        'warehouse_note',
    ];

    protected $hidden = [
        'encrypted_address',
    ];

    protected function casts(): array
    {
        return [
            'address_confirmed_at' => 'datetime',
            'dispatched_at' => 'datetime',
            'delivered_at' => 'datetime',
        ];
    }

    // -------------------------------------------------------------------------
    // Address helpers — PII is always encrypted at rest
    // -------------------------------------------------------------------------

    /**
     * Store a shipping address. The array is JSON-encoded then encrypted.
     * Never store address data in a plaintext column.
     */
    public function setAddress(array $address): void
    {
        $this->encrypted_address = Crypt::encryptString(json_encode($address));
        $this->save();
    }

    /**
     * Decrypt and return the shipping address array.
     * Only call from authenticated admin contexts.
     */
    public function decryptAddress(): ?array
    {
        if (! $this->encrypted_address) {
            return null;
        }

        try {
            return json_decode(Crypt::decryptString($this->encrypted_address), true);
        } catch (\Throwable) {
            return null;
        }
    }

    // -------------------------------------------------------------------------
    // Relationships
    // -------------------------------------------------------------------------

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    public function processedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'processed_by');
    }
}
