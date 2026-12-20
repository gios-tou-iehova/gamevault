<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FixHeadsetImagesSeeder extends Seeder
{
    public function run(): void
    {
        $base = rtrim(config('app.url', 'http://127.0.0.1:8000'), '/');

        $fixes = [
            'steelseries-arctis-nova-pro-wireless'
                => $base . '/images/products/steelseries-arctis-nova-pro-wireless.png',
            'hyperx-cloud-iii-wireless'
                => $base . '/images/products/hyperx-cloud-iii-wireless.jpg',
        ];

        $updated = 0;
        foreach ($fixes as $slug => $url) {
            $updated += DB::table('products')
                ->where('slug', $slug)
                ->update(['image_url' => $url, 'updated_at' => now()]);
        }

        $this->command->info("Updated {$updated} headset images.");
    }
}
