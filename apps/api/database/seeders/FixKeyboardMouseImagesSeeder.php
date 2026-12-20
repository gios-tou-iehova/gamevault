<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FixKeyboardMouseImagesSeeder extends Seeder
{
    public function run(): void
    {
        $base = rtrim(config('app.url', 'http://127.0.0.1:8000'), '/');

        $fixes = [
            'asus-rog-azoth-wireless-mechanical'
                => $base . '/images/products/asus-rog-azoth.png',
            'steelseries-apex-pro-tkl-2023-wireless'
                => $base . '/images/products/steelseries-apex-pro-tkl.png',
            'corsair-k70-max-rgb-gaming-keyboard'
                => $base . '/images/products/corsair-k70-max.jpg',
            'logitech-g-pro-x-superlight-2-wireless'
                => $base . '/images/products/logitech-g-pro-x-superlight-2.png',
        ];

        $updated = 0;
        foreach ($fixes as $slug => $url) {
            $updated += DB::table('products')
                ->where('slug', $slug)
                ->update(['image_url' => $url, 'updated_at' => now()]);
        }

        $this->command->info("Updated {$updated} product images.");
    }
}
