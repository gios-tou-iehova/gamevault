<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class MarketplaceCategorySeeder extends Seeder
{
    public function run(): void
    {
        $digitalCategories = [
            [
                'name' => 'Video games',
                'slug' => 'video-games',
                'description' => 'Full digital game keys and instant platform activations.',
                'sort_order' => 1,
            ],
            [
                'name' => 'DLCs and expansions',
                'slug' => 'dlcs-and-expansions',
                'description' => 'Story expansions, season passes, and add-on content.',
                'sort_order' => 2,
            ],
            [
                'name' => 'Gaming subscriptions and memberships',
                'slug' => 'gaming-subscriptions-and-memberships',
                'description' => 'Monthly and annual memberships for console and PC networks.',
                'sort_order' => 3,
            ],
            [
                'name' => 'Game currencies and top-ups',
                'slug' => 'game-currencies-and-top-ups',
                'description' => 'In-game wallet top-ups, points, and virtual currencies.',
                'sort_order' => 4,
            ],
            [
                'name' => 'Digital codes',
                'slug' => 'digital-codes',
                'description' => 'Redeemable digital vouchers and platform activation codes.',
                'sort_order' => 5,
            ],
            [
                'name' => 'Digital gaming services and items',
                'slug' => 'digital-gaming-services-and-items',
                'description' => 'Digital packs, in-game items, and specialized player services.',
                'sort_order' => 6,
            ],
        ];

        $physicalCategories = [
            [
                'name' => 'Gaming PC',
                'slug' => 'gaming-pc',
                'description' => 'Entry-level, mid-range, 4K enthusiast, SFF mini, and custom liquid-cooled towers ($800–$6,000+).',
                'sort_order' => 1,
            ],
            [
                'name' => 'Gaming Laptop',
                'slug' => 'gaming-laptop',
                'description' => 'Budget, mid-range performance, thin & light ultraportable, and 18-inch desktop replacements ($750–$4,500+).',
                'sort_order' => 2,
            ],
            [
                'name' => 'PlayStation 5',
                'slug' => 'playstation-5',
                'description' => 'PS5 Slim Digital Edition, Standard Disc Edition, and official game bundles ($450–$560).',
                'sort_order' => 3,
            ],
            [
                'name' => 'PlayStation 5 Pro',
                'slug' => 'playstation-5-pro',
                'description' => 'PS5 Pro 2TB Digital console and complete setup with detachable Disc Drive & stand ($700–$810).',
                'sort_order' => 4,
            ],
            [
                'name' => 'Xbox Series X',
                'slug' => 'xbox-series-x',
                'description' => 'Xbox Series X 1TB Digital Robot White, 1TB Carbon Black, and 2TB Galaxy Black ($450–$600).',
                'sort_order' => 5,
            ],
            [
                'name' => 'Xbox Series S',
                'slug' => 'xbox-series-s',
                'description' => 'Compact all-digital Xbox Series S in 512GB and 1TB editions ($300–$350).',
                'sort_order' => 6,
            ],
            [
                'name' => 'Nintendo Switch 2',
                'slug' => 'nintendo-switch-2',
                'description' => 'Nintendo Switch 2 hybrid console and launch game bundles ($450–$500).',
                'sort_order' => 7,
            ],
            [
                'name' => 'Steam Deck OLED',
                'slug' => 'steam-deck-oled',
                'description' => 'Steam Deck OLED 512GB, 1TB etched glass, and Limited Edition translucent handhelds ($550–$750).',
                'sort_order' => 8,
            ],
            [
                'name' => 'Gaming Monitor',
                'slug' => 'gaming-monitor',
                'description' => '1080p high-refresh, 1440p QHD, 34-inch curved ultrawide, and 360Hz–540Hz esports monitors ($150–$800).',
                'sort_order' => 9,
            ],
            [
                'name' => '4K OLED Gaming Monitor',
                'slug' => '4k-oled-gaming-monitor',
                'description' => '27"/32" 4K 240Hz QD-OLED, dual-mode WOLED 480Hz, and entry OLED panels ($500–$1,400).',
                'sort_order' => 10,
            ],
            [
                'name' => 'Gaming Television',
                'slug' => 'gaming-television',
                'description' => '4K 120Hz QLED and flagship 144Hz OLED gaming TVs from 42" to 77" ($500–$2,800).',
                'sort_order' => 11,
            ],
            [
                'name' => 'Graphics Card / GPU',
                'slug' => 'graphics-card-gpu',
                'description' => '1080p budget, 1440p mid-range, 4K high-end, and flagship RTX 4090 / 5090 GPUs ($200–$3,500).',
                'sort_order' => 12,
            ],
            [
                'name' => 'Gaming SSD Storage',
                'slug' => 'gaming-ssd-storage',
                'description' => 'PCIe Gen 4 & Gen 5 NVMe M.2 drives, rugged portable SSDs, and Xbox expansion cards ($80–$500).',
                'sort_order' => 13,
            ],
            [
                'name' => 'Gaming NAS Storage System',
                'slug' => 'gaming-nas-storage-system',
                'description' => '2-bay, 4-bay, and all-flash NVMe NAS enclosures plus NAS-rated enterprise drives ($100–$900).',
                'sort_order' => 14,
            ],
            [
                'name' => 'Controllers and accessories',
                'slug' => 'controllers-and-accessories',
                'description' => 'Pro Hall-effect gamepads, wireless controllers, and charging accessories.',
                'sort_order' => 15,
            ],
            [
                'name' => 'Headsets',
                'slug' => 'headsets',
                'description' => 'Wireless and studio-grade spatial gaming headsets.',
                'sort_order' => 16,
            ],
            [
                'name' => 'Keyboards and mice',
                'slug' => 'keyboards-and-mice',
                'description' => 'Mechanical keyboards, CNC alloy keycaps, and precision gaming peripherals.',
                'sort_order' => 17,
            ],
            [
                'name' => 'Gaming chairs and desks',
                'slug' => 'gaming-chairs-and-desks',
                'description' => 'Ergonomic seating and modular gaming desk setups.',
                'sort_order' => 18,
            ],
        ];

        foreach ($digitalCategories as $item) {
            Category::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'name' => $item['name'],
                    'marketplace_type' => 'digital',
                    'description' => $item['description'],
                    'sort_order' => $item['sort_order'],
                    'is_active' => true,
                ]
            );
        }

        foreach ($physicalCategories as $item) {
            Category::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'name' => $item['name'],
                    'marketplace_type' => 'physical',
                    'description' => $item['description'],
                    'sort_order' => $item['sort_order'],
                    'is_active' => true,
                ]
            );
        }
    }
}
