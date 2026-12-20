<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FixLocalImagesSeeder extends Seeder
{
    public function run(): void
    {
        $base = rtrim(config('app.url', 'http://127.0.0.1:8000'), '/');

        $fixes = [
            'autonomous-ergochair-pro-mesh'          => $base . '/images/products/ergochair-pro.jpg',
            'flexispot-e7-pro-motorized-standing-desk' => $base . '/images/products/flexispot-e7-pro.jpg',
            'secretlab-magnus-pro-standing-desk'     => $base . '/images/products/secretlab-magnus-pro.jpg',
        ];

        $updated = 0;
        foreach ($fixes as $slug => $url) {
            $updated += DB::table('products')
                ->where('slug', $slug)
                ->update(['image_url' => $url, 'updated_at' => now()]);
        }

        $this->command->info("Local image URLs set for {$updated} products.");
    }
}
