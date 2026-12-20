<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FixChairStreamImagesSeeder extends Seeder
{
    public function run(): void
    {
        $base = rtrim(config('app.url', 'http://127.0.0.1:8000'), '/');

        $fixes = [
            'andaseat-kaiser-3-xl-gaming-chair'
                => $base . '/images/products/andaseat-kaiser-3-xl.webp',
            'corsair-t3-rush-gaming-chair'
                => $base . '/images/products/corsair-t3-rush.jpg',
            'elgato-stream-deck-mk2'
                => $base . '/images/products/elgato-stream-deck-mk2.jpg',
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
