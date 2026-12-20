<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable([
    'name',
    'email',
    'country',
    'city',
    'password',
    'email_verification_token',
    'email_verification_sent_at',
    'email_verified_at',
    'wallet_balance',
    'role',
])]
#[Hidden(['password', 'remember_token', 'email_verification_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'email_verification_sent_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function investments(): HasMany
    {
        return $this->hasMany(Investment::class);
    }

    public function walletDeposits(): HasMany
    {
        return $this->hasMany(WalletDeposit::class);
    }

    public function vaultNotifications(): HasMany
    {
        return $this->hasMany(VaultNotification::class);
    }
}
