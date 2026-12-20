<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FixCockpitImagesSeeder extends Seeder
{
    public function run(): void
    {
        $base = rtrim(config('app.url', 'http://127.0.0.1:8000'), '/');

        $fixes = [
            'next-level-racing-f-gt-lite-cockpit'
                => $base . '/images/products/nlr-f-gt-lite.jpg',
            'next-level-racing-f-gt-cockpit'
                => $base . '/images/products/nlr-f-gt.jpg',
            'playseat-challenge-x-foldable-sim-seat'
                => $base . '/images/products/playseat-challenge-x.jpg',
        ];

        $updated = 0;
        foreach ($fixes as $slug => $url) {
            $updated += DB::table('products')
                ->where('slug', $slug)
                ->update(['image_url' => $url, 'updated_at' => now()]);
        }

        $this->command->info("Updated {$updated} cockpit images.");
    }
}
