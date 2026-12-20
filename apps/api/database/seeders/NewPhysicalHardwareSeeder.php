<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class NewPhysicalHardwareSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Update the 11 broken + duplicate physical items to their new unique local images
        $fixedSlugs = [
            'arozzi-arena-xl-gaming-desk',
            'elgato-game-capture-4k-s',
            'elgato-game-capture-neo',
            'elgato-key-light-wifi-led',
            'elgato-stream-deck-xl',
            'elgato-wave-xlr-audio-interface',
            'xbox-elite-wireless-controller-series-2-core-white',
            'xbox-elite-series-2-component-pack',
            'logitech-driving-force-shifter',
            'moza-r3-bundle-xbox-pc',
            'astro-a50-x-lightspeed-white',
        ];

        foreach ($fixedSlugs as $slug) {
            Product::where('slug', $slug)->update([
                'image_url' => '/assets/products/physical/' . $slug . '.jpg',
            ]);
        }

        // 2. Seed 12 brand-new latest-gen physical gaming hardware items (official MSRP + Rush Discount)
        $newItems = [
            [
                'sku' => 'GV-PHY-301',
                'name' => 'ASUS ROG Ally X (1TB SSD, 24GB RAM) Handheld PC',
                'slug' => 'asus-rog-ally-x-1tb-handheld',
                'category' => 'steam-deck-oled',
                'platform' => 'PC Handheld',
                'price' => 699.99,
                'stock' => 12,
                'image_url' => '/assets/products/physical/asus-rog-ally-x-1tb-handheld.jpg',
                'description' => "Official Retail MSRP: \$799.99 | GameVault Rush Price: \$699.99 (12.5% OFF — Save \$100.00)\nAMD Ryzen Z1 Extreme handheld powerhouse with 24GB LPDDR5X RAM, 1TB PCIe Gen 4 SSD, 80Wh double-capacity battery, and 120Hz VRR display.",
            ],
            [
                'sku' => 'GV-PHY-302',
                'name' => 'Lenovo Legion Go S (8-Inch 120Hz Handheld PC)',
                'slug' => 'lenovo-legion-go-s-handheld',
                'category' => 'steam-deck-oled',
                'platform' => 'PC Handheld',
                'price' => 619.99,
                'stock' => 10,
                'image_url' => '/assets/products/physical/lenovo-legion-go-s-handheld.jpg',
                'description' => "Official Retail MSRP: \$699.99 | GameVault Rush Price: \$619.99 (11.4% OFF — Save \$80.00)\n8-inch 120Hz PureSight VRR handheld gaming PC with Hall-effect joysticks, dual USB4 ports, and ergonomic Glacier White unibody chassis.",
            ],
            [
                'sku' => 'GV-PHY-303',
                'name' => 'PlayStation Portal Remote Player — Midnight Black',
                'slug' => 'playstation-portal-midnight-black-ps5',
                'category' => 'playstation-5',
                'platform' => 'PS5',
                'price' => 174.99,
                'stock' => 18,
                'image_url' => '/assets/products/physical/playstation-portal-midnight-black-ps5.jpg',
                'description' => "Official Retail MSRP: \$199.99 | GameVault Rush Price: \$174.99 (12.5% OFF — Save \$25.00)\nOfficial Sony Midnight Black 8-inch 1080p 60fps Remote Player with full DualSense haptic feedback and adaptive triggers for PS5 & Cloud Streaming.",
            ],
            [
                'sku' => 'GV-PHY-304',
                'name' => 'Razer Kitsune All-Button Optical Arcade Controller',
                'slug' => 'razer-kitsune-optical-arcade-controller',
                'category' => 'controllers-and-accessories',
                'platform' => 'PS5 / PC',
                'price' => 259.99,
                'stock' => 9,
                'image_url' => '/assets/products/physical/razer-kitsune-optical-arcade-controller.jpg',
                'description' => "Official Retail MSRP: \$299.99 | GameVault Rush Price: \$259.99 (13.3% OFF — Save \$40.00)\nTournament-grade leverless arcade fightstick with Razer Low-Profile Linear Optical Switches, slim aluminum top plate, and Chroma RGB.",
            ],
            [
                'sku' => 'GV-PHY-305',
                'name' => 'Sony INZONE Buds Wireless Noise-Canceling Gaming Earbuds',
                'slug' => 'sony-inzone-buds-wireless-gaming',
                'category' => 'headsets',
                'platform' => 'PS5 / PC',
                'price' => 174.99,
                'stock' => 15,
                'image_url' => '/assets/products/physical/sony-inzone-buds-wireless-gaming.jpg',
                'description' => "Official Retail MSRP: \$199.99 | GameVault Rush Price: \$174.99 (12.5% OFF — Save \$25.00)\nUltra-low latency 2.4GHz USB-C dongle gaming earbuds with 360 Spatial Sound, Active Noise Canceling, and 12-hour battery life.",
            ],
            [
                'sku' => 'GV-PHY-306',
                'name' => 'Samsung Odyssey OLED G9 (49-Inch Dual QHD 240Hz Curved)',
                'slug' => 'samsung-odyssey-oled-g9-49-curved',
                'category' => '4k-oled-gaming-monitor',
                'platform' => 'PC / Multi',
                'price' => 1549.99,
                'stock' => 6,
                'image_url' => '/assets/products/physical/samsung-odyssey-oled-g9-49-curved.jpg',
                'description' => "Official Retail MSRP: \$1,799.99 | GameVault Rush Price: \$1,549.99 (13.9% OFF — Save \$250.00)\n49-inch 1800R curved QD-OLED super-ultrawide display (5120×1440) with 0.03ms GTG response time, 240Hz refresh rate, and Neo Quantum Processor Pro.",
            ],
            [
                'sku' => 'GV-PHY-307',
                'name' => 'ASUS ROG Swift OLED PG32UCDM (32-Inch 4K 240Hz QD-OLED)',
                'slug' => 'asus-rog-swift-pg32ucdm-4k-oled',
                'category' => '4k-oled-gaming-monitor',
                'platform' => 'PC / PS5 / Xbox',
                'price' => 1129.99,
                'stock' => 7,
                'image_url' => '/assets/products/physical/asus-rog-swift-pg32ucdm-4k-oled.jpg',
                'description' => "Official Retail MSRP: \$1,299.99 | GameVault Rush Price: \$1,129.99 (13.1% OFF — Save \$170.00)\nFlagship 32-inch 4K UHD 240Hz QD-OLED gaming monitor with custom graphene heatsink, Dolby Vision HDR, HDMI 2.1, and 90W USB-C PD.",
            ],
            [
                'sku' => 'GV-PHY-308',
                'name' => 'Razer Huntsman V3 Pro TKL Analog Optical Keyboard',
                'slug' => 'razer-huntsman-v3-pro-tkl-keyboard',
                'category' => 'keyboards-and-mice',
                'platform' => 'PC',
                'price' => 189.99,
                'stock' => 14,
                'image_url' => '/assets/products/physical/razer-huntsman-v3-pro-tkl-keyboard.jpg',
                'description' => "Official Retail MSRP: \$219.99 | GameVault Rush Price: \$189.99 (13.6% OFF — Save \$30.00)\nEsports tenkeyless keyboard with Gen-2 Analog Optical Switches, Rapid Trigger Mode, adjustable 0.1–4.0mm actuation, and brushed aluminum top plate.",
            ],
            [
                'sku' => 'GV-PHY-309',
                'name' => 'ASUS ROG Harpe Ace Extreme Carbon Fiber Gaming Mouse',
                'slug' => 'asus-rog-harpe-ace-extreme-mouse',
                'category' => 'keyboards-and-mice',
                'platform' => 'PC',
                'price' => 214.99,
                'stock' => 11,
                'image_url' => '/assets/products/physical/asus-rog-harpe-ace-extreme-mouse.jpg',
                'description' => "Official Retail MSRP: \$249.99 | GameVault Rush Price: \$214.99 (14.0% OFF — Save \$35.00)\n47-gram real carbon fiber esports wireless mouse with 42,000 DPI ROG AimPoint Pro sensor, 8000Hz Polling Rate Booster, and Corning Gorilla Glass skates.",
            ],
            [
                'sku' => 'GV-PHY-310',
                'name' => 'Fanatec Gran Turismo DD Pro (8Nm Direct Drive Racing Wheel)',
                'slug' => 'fanatec-gran-turismo-dd-pro-8nm',
                'category' => 'controllers-and-accessories',
                'platform' => 'PS5 / PC',
                'price' => 739.99,
                'stock' => 5,
                'image_url' => '/assets/products/physical/fanatec-gran-turismo-dd-pro-8nm.jpg',
                'description' => "Official Retail MSRP: \$849.95 | GameVault Rush Price: \$739.99 (12.9% OFF — Save \$109.96)\nOfficial Gran Turismo direct-drive wheel base with Boost Kit 180 (8Nm peak torque), Polyphony Digital steering wheel, and CSL aluminum pedal set.",
            ],
            [
                'sku' => 'GV-PHY-311',
                'name' => 'Herman Miller × Logitech G Embody Gaming Chair',
                'slug' => 'herman-miller-logitech-g-embody-chair',
                'category' => 'gaming-chairs-and-desks',
                'platform' => 'Multi',
                'price' => 1629.99,
                'stock' => 4,
                'image_url' => '/assets/products/physical/herman-miller-logitech-g-embody-chair.jpg',
                'description' => "Official Retail MSRP: \$1,895.00 | GameVault Rush Price: \$1,629.99 (14.0% OFF — Save \$265.01)\nEngineered with copper-infused cooling foam, Backfit spine alignment matrix, and dynamic pixel support for marathon esports sessions.",
            ],
            [
                'sku' => 'GV-PHY-312',
                'name' => 'NVIDIA GeForce RTX 5080 Founders Edition (16GB GDDR7)',
                'slug' => 'nvidia-geforce-rtx-5080-founders-edition',
                'category' => 'graphics-card-gpu',
                'platform' => 'PC',
                'price' => 899.99,
                'stock' => 6,
                'image_url' => '/assets/products/physical/nvidia-geforce-rtx-5080-founders-edition.jpg',
                'description' => "Official Retail MSRP: \$999.99 | GameVault Rush Price: \$899.99 (10.0% OFF — Save \$100.00)\nBlackwell architecture 2-slot dual-flow-through Founders Edition GPU with 16GB GDDR7, DLSS 4 Multi Frame Generation, and PCIe 5.0.",
            ],
        ];

        foreach ($newItems as $item) {
            Product::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'sku' => $item['sku'],
                    'name' => $item['name'],
                    'category' => $item['category'],
                    'product_type' => 'physical',
                    'platform' => $item['platform'],
                    'price' => $item['price'],
                    'currency' => 'USD',
                    'stock' => $item['stock'],
                    'image_url' => $item['image_url'],
                    'description' => $item['description'],
                    'is_active' => true,
                ]
            );
        }
    }
}
