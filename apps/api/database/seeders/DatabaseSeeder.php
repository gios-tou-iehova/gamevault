

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            MarketplaceCategorySeeder::class,
            PhysicalCatalogSeeder::class,
            DigitalCatalogSeeder::class,
            DigitalCatalogBatch2Seeder::class,
            LatestDigitalGamesSeeder::class,
            NewPhysicalHardwareSeeder::class,
            CryptoWalletSeeder::class,
        ]);

        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => bcrypt('password'),
            ]
        );
    }
}
