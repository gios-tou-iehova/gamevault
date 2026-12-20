<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'product_id',
        'product_name',
        'unit_price',
        'quantity',
        'subtotal',
        'intake_details',
        'division',
        'fulfillment_status',
        'requires_manual_review',
        'fulfilled_at',
    ];

    protected function casts(): array
    {
        return [
            'unit_price' => 'decimal:2',
            'quantity' => 'integer',
            'subtotal' => 'decimal:2',
            'intake_details' => 'array',
            'requires_manual_review' => 'boolean',
            'fulfilled_at' => 'datetime',
        ];
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    public function isDigital(): bool
    {
        return $this->division === 'NON-VISUAL';
    }

    public function isPhysical(): bool
    {
        return $this->division === 'VISUAL';
    }

    /**
     * High-risk SKUs that require manual admin review before fulfillment.
     * GV-0101, GV-0102, GV-0107, GV-0109, GV-0111
     */
    public static function highRiskSkus(): array
    {
        return ['GV-0101', 'GV-0102', 'GV-0107', 'GV-0109', 'GV-0111'];
    }

    // -------------------------------------------------------------------------
    // Relationships
    // -------------------------------------------------------------------------

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** The vault key that has been assigned to this line item (after fulfillment). */
    public function assignedVaultKey(): HasOne
    {
        return $this->hasOne(VaultKey::class, 'assigned_to_order_item_id');
    }

    /** The vault key that is currently reserved for this line item (before fulfillment). */
    public function reservedVaultKey(): HasOne
    {
        return $this->hasOne(VaultKey::class, 'reserved_for_order_item_id');
    }

    public function physicalAllocation(): HasOne
    {
        return $this->hasOne(PhysicalAllocation::class);
    }

    public function deliveryLogs(): HasMany
    {
        return $this->hasMany(DeliveryLog::class);
    }
}
