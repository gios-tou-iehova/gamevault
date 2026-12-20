<?php

namespace Database\Seeders;

use App\Models\CryptoWallet;
use Illuminate\Database\Seeder;

class CryptoWalletSeeder extends Seeder
{
    public function run(): void
    {
        $wallets = [
            [
                'symbol' => 'BTC',
                'name' => 'Bitcoin',
                'network' => 'Bitcoin (Native SegWit)',
                'address' => 'bc1qf0gm53ddy7sznc679gjxwqhdtav7crxxgl4dy0',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'symbol' => 'ETH',
                'name' => 'Ethereum',
                'network' => 'Ethereum (ERC-20)',
                'address' => '0x008F87DAD0f1a3FfC199Af968c1DD21264801FEf',
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'symbol' => 'USDT',
                'name' => 'Tether USD',
                'network' => 'ERC-20 / BEP-20',
                'address' => '0x008F87DAD0f1a3FfC199Af968c1DD21264801FEf',
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'symbol' => 'USDC',
                'name' => 'USD Coin',
                'network' => 'ERC-20 / BEP-20',
                'address' => '0x008F87DAD0f1a3FfC199Af968c1DD21264801FEf',
                'is_active' => true,
                'sort_order' => 4,
            ],
            [
                'symbol' => 'BNB',
                'name' => 'BNB',
                'network' => 'BNB Smart Chain (BEP-20)',
                'address' => '0x008F87DAD0f1a3FfC199Af968c1DD21264801FEf',
                'is_active' => true,
                'sort_order' => 5,
            ],
            [
                'symbol' => 'SOL',
                'name' => 'Solana',
                'network' => 'Solana Mainnet',
                'address' => '3fttNZ2c9o5k81ubaknYsMCynmuzdJNGuSxzDq8CKQai',
                'is_active' => true,
                'sort_order' => 6,
            ],
        ];

        foreach ($wallets as $w) {
            CryptoWallet::updateOrCreate(
                ['symbol' => $w['symbol']],
                $w
            );
        }
    }
}
