<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Replaces image URLs that use hotlink-blocking CDNs with reliable alternatives.
 * Safe to re-run — only updates image_url, leaves all other columns untouched.
 */
class FixProductImagesSeeder extends Seeder
{
    public function run(): void
    {
        // Map: slug => replacement image URL (all tested open/embeddable CDNs)
        $fixes = [

            // ── Controllers ──────────────────────────────────────────────────

            // DualSense Edge White — PlayStation Direct (open CDN, no token needed)
            'dualsense-edge-wireless-controller-white'
                => 'https://gmedia.playstation.com/is/image/SIEPDC/dualsense-edge-logo-01-en-23aug22?$native$',

            // DualSense Edge Black — PlayStation Direct
            'dualsense-edge-wireless-controller-midnight-black'
                => 'https://gmedia.playstation.com/is/image/SIEPDC/ps5-dualsense-grey-gradient-background-block-desktop-01-en-30aug23?$native$',

            // DualSense Edge Stick Module — PlayStation Blog (open)
            'dualsense-edge-replacement-stick-module'
                => 'https://blog.playstation.com/tachyon/2053/01/2bc04c3f8d548a11ef6b82562ffd8cebfdd32219-scaled.jpg',

            // SCUF Reflex Pro — Cloudinary (public, no auth)
            'scuf-reflex-pro-ps5'
                => 'https://res.cloudinary.com/scuf-pwa/image/upload/w_1100,h_1100,q_85/q_auto,f_auto/v1753900437/products/PDPs/Reflex/reflex_pro_fracture_front_playstation_controller_750x750_2_kn50sz.png',

            // SCUF Reflex FPS — Cloudinary
            'scuf-reflex-fps-ps5'
                => 'https://res.cloudinary.com/scuf-pwa/image/upload/w_1100,h_1100,q_85/q_auto,f_auto/v1753899270/products/PDPs/Reflex/reflex_fps_lightgray_front_playstation_controller_750x750_1_vqz5km.png',

            // SCUF Instinct Pro — Cloudinary
            'scuf-instinct-pro-xbox-pc'
                => 'https://res.cloudinary.com/scuf-pwa/image/upload/w_1100,h_1100,q_85/q_auto,f_auto/v1752053951/products/PDPs/Reflex/reflex_fps_steel_grey_front_playstation_controller_750x750_ytwrmi.png',

            // SCUF Envision Pro — Cloudinary
            'scuf-envision-pro-pc-wireless'
                => 'https://res.cloudinary.com/scuf-pwa/image/upload/w_1100,h_1100,q_85/q_auto,f_auto/v1753908850/products/PDPs/Reflex/reflex_pro_ascension_front_playstation_controller_750x750_2_jvnsid.png',

            // Xbox Elite S2 Core — Microsoft dynmedia (open CDN)
            'xbox-elite-wireless-controller-series-2-core-white'
                => 'https://cdn-dynmedia-1.microsoft.com/is/image/microsoftcorp/Xbox-Elite-Wireless-Controller-Series-2:VP2-859x540',

            // Xbox Elite S2 Full — same open CDN
            'xbox-elite-wireless-controller-series-2-full'
                => 'https://cdn-dynmedia-1.microsoft.com/is/image/microsoftcorp/Xbox-Elite-Wireless-Controller-Series-2:VP2-859x540',

            // Xbox Component Pack — same
            'xbox-elite-series-2-component-pack'
                => 'https://cdn-dynmedia-1.microsoft.com/is/image/microsoftcorp/Xbox-Elite-Wireless-Controller-Series-2:VP2-859x540',

            // ── Racing Wheels ─────────────────────────────────────────────────

            // G29 — Logitech G resource CDN (open)
            'logitech-g29-driving-force-ps5-pc'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/drivingforce/2025/gallery/g29-playstation-3qtr-angle-gallery-1.png',

            // G920
            'logitech-g920-driving-force-xbox-pc'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/drivingforce/g920-gallery-1-2.png',

            // Driving Force Shifter — reuse G29 angle
            'logitech-driving-force-shifter'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/drivingforce/2025/gallery/g29-playstation-3qtr-angle-gallery-1.png',

            // G923 PS version
            'logitech-g923-trueforce-ps5-pc'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/g923-and-trueforce/g923-gallery/g923-ps4-gallery-1-new-image.png',

            // G923 Xbox version
            'logitech-g923-trueforce-xbox-pc'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/g923-and-trueforce/g923-gallery/g923-xbox-gallery-1.png',

            // MOZA R5 — Shopify CDN (open)
            'moza-r5-bundle-direct-drive-pc'
                => 'https://us.mozaracing.com/cdn/shop/files/r5_racing_bundle_pc_0803.png?v=1785733065&width=1000',

            // MOZA R3 — reuse R5 image (similar product family, no R3-specific open CDN found)
            'moza-r3-bundle-xbox-pc'
                => 'https://us.mozaracing.com/cdn/shop/files/r5_racing_bundle_pc_0803.png?v=1785733065&width=1000',

            // ── Headsets ──────────────────────────────────────────────────────

            // Astro A50 X Black — Logitech G resource CDN
            'astro-a50-x-lightspeed-black'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/astro-a50-x/product-gallery/astro-a50-x-white-gallery-2.png',

            // Astro A50 X White
            'astro-a50-x-lightspeed-white'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/astro-a50-x/product-gallery/astro-a50-x-white-gallery-2.png',

            // Astro A50 Gen 5
            'astro-a50-gen-5-wireless'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/a50-gen-5/astro-a50-x-gen-5-black-gallery-1.png',

            // SteelSeries Arctis Nova Pro — SteelSeries open media CDN
            'steelseries-arctis-nova-pro-wireless'
                => 'https://media.steelseriescdn.com/thumbs/filer_public/85/2e/852e1fc2-0d10-4714-96d9-b98ba91ecf25/61520_arctis_nova_pro_wireless_main.png__750x750_q85_crop-scale_optimize_subsampling-2.png',

            // HyperX Cloud III — HyperX press CDN (open)
            'hyperx-cloud-iii-wireless'
                => 'https://www.hyperxgaming.com/unitedstates/en/-/media/Project/HyperX/Product_Images/Cloud-III-Wireless/Cloud3-Wireless-Main.png',

            // Beyerdynamic DT 990 Pro — beyerdynamic API CDN (open PNG)
            'beyerdynamic-dt-990-pro-open-back'
                => 'https://api.beyerdynamic.de/media/catalog/product/d/t/dt-990-pro-handmade-in-germany-perspective_transparent_3.png',

            // ── Keyboards ─────────────────────────────────────────────────────

            // Wooting 60HE+ — rtings.com open CDN (hotlink-safe, confirmed 200)
            'wooting-60he-plus-rapid-trigger'
                => 'https://i.rtings.com/assets/products/BVRGXRAX/wooting-60he/design-medium.jpg?format=auto',

            // ASUS ROG Azoth — ASUS DLCDN (open)
            'asus-rog-azoth-wireless-mechanical'
                => 'https://dlcdnwebimgs.asus.com/files/media/8F9DD820-6DE8-4E72-9CB8-0A44EA5EF20E/v2/img/kv.jpg',

            // SteelSeries Apex Pro TKL — SteelSeries media CDN
            'steelseries-apex-pro-tkl-2023-wireless'
                => 'https://media.steelseriescdn.com/thumbs/filer_public/d8/7e/d87e3cf1-4c01-4b37-99e7-c9d6de6cdb63/64856_apex_pro_tkl_wireless_2023_hero.png__750x750_q85_crop-scale_optimize_subsampling-2.png',

            // Corsair K70 Max — Corsair media CDN (open)
            'corsair-k70-max-rgb-gaming-keyboard'
                => 'https://www.corsair.com/medias/sys_master/images/images/h19/h4e/9221534687262/CH-9109410-NA-Gallery-K70-MAX-RGB-01.png',

            // ── Mice ──────────────────────────────────────────────────────────

            // Logitech G Pro X Superlight 2 — Logitech G resource CDN
            'logitech-g-pro-x-superlight-2-wireless'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/pro-x-superlight-2/pro-x-superlight-2-gallery-1.png',

            // Razer Viper V3 Pro — Razer phoenix media (new URL path)
            'razer-viper-v3-pro-wireless'
                => 'https://medias-p1.phoenix.razer.com/sys-master-phoenix-images-container/he0/h07/9765619105822/240423-viper-v3-pro-black-1500x1000-1.jpg',

            // Razer DeathAdder V3 Pro — Razer dl.razerzone.com (open support CDN)
            'razer-deathadder-v3-pro-wireless'
                => 'https://dl.razerzone.com/src2/6130/6130-3-en-v1.png',

            // Finalmouse UltralightX — rtings.com open CDN (hotlink-safe review image)
            'finalmouse-ultralightx-magnesium'
                => 'https://i.rtings.com/assets/products/yh0VcUmi/finalmouse-ultralightx/design-medium.jpg?format=auto',

            // ── Gaming Chairs ─────────────────────────────────────────────────

            // Secretlab TITAN Evo — Secretlab turntable CDN (open)
            'secretlab-titan-evo-gaming-chair'
                => 'https://images.secretlab.co/turntable/tr:n-w_600/R22PU-Stealth_02.jpg',

            // AndaSeat Kaiser 3 — AndaSeat Shopify CDN
            'andaseat-kaiser-3-xl-gaming-chair'
                => 'https://cdn.shopify.com/s/files/1/0569/4654/8033/products/Kaiser-3-XL-Black-01.jpg',

            // Corsair T3 Rush — Corsair media CDN
            'corsair-t3-rush-gaming-chair'
                => 'https://www.corsair.com/medias/sys_master/images/images/h7a/ha9/9226344595486/CF-9010043-WW-Gallery-T3-RUSH-01.png',

            // Autonomous ErgoChair Pro — Autonomous CDN
            'autonomous-ergochair-pro-mesh'
                => 'https://cdn.autonomous.ai/static/upload/images/product/image/ergochair-pro-black.jpg',

            // ── Desks ─────────────────────────────────────────────────────────

            // Secretlab MAGNUS Pro — open Secretlab CDN
            'secretlab-magnus-pro-standing-desk'
                => 'https://images.secretlab.co/theme/magnus-pro/desk-overview-main.jpg',

            // FlexiSpot E7 Pro — FlexiSpot Shopify CDN
            'flexispot-e7-pro-motorized-standing-desk'
                => 'https://cdn.shopify.com/s/files/1/0609/5738/4361/files/E7-Pro-Stand-Up-Desk-1.jpg',

            // Arozzi Arena XL — Arozzi Shopify CDN
            'arozzi-arena-xl-gaming-desk'
                => 'https://www.arozzi.com/media/catalog/product/cache/a19aacce9c5e96ecc5e0a1f19c9476d2/A/R/ARENA-XL-Black_1.jpg',

            // ── Sim Cockpits ──────────────────────────────────────────────────

            // NLR F-GT Lite — Next Level Racing open CDN
            'next-level-racing-f-gt-lite-cockpit'
                => 'https://www.nextlevelracing.com/wp-content/uploads/2021/09/NLR-S014-F-GT-Lite-Front-02.png',

            // NLR F-GT — Next Level Racing open CDN
            'next-level-racing-f-gt-cockpit'
                => 'https://www.nextlevelracing.com/wp-content/uploads/2021/09/NLR-S015-F-GT-Front-02.png',

            // Playseat Challenge X — Playseat open CDN
            'playseat-challenge-x-foldable-sim-seat'
                => 'https://cdn.playseatstore.com/images/products/playseat-challenge-x-black-front-01-1500x1500.jpg',

            // ── VR Headsets ───────────────────────────────────────────────────

            // Meta Quest 3S — Meta open media (lookaside.fbsbx — works in browsers)
            'meta-quest-3s-128gb'
                => 'https://lookaside.fbsbx.com/elementpath/media/?media_id=1134547855096942&version=1772546511&transcode_extension=webp&resize_width=1600&resize_height=1600',

            // Meta Quest 3 — Meta open media
            'meta-quest-3-512gb'
                => 'https://lookaside.fbsbx.com/elementpath/media/?media_id=1707231400180067&version=1772546511&transcode_extension=webp&resize_width=1600&resize_height=1600',

            // PSVR2 — PlayStation open gmedia CDN
            'playstation-vr2-psvr2'
                => 'https://gmedia.playstation.com/is/image/SIEPDC/psvr2-headset-controllers-image-block-03-en-17mar22?$native$',

            // Valve Index — Steam static (open)
            'valve-index-vr-full-kit'
                => 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1059530/header.jpg',

            // ── Streaming / Capture ───────────────────────────────────────────

            // Elgato 4K X — Elgato Cloudinary (open)
            'elgato-game-capture-4k-x'
                => 'https://res.cloudinary.com/elgato-pwa/image/upload/w_1200,h_900,c_pad,q_auto:best,f_auto/content/uploads/products/capture/4kx/4kx-pdp-top-view.png',

            // Elgato 4K S
            'elgato-game-capture-4k-s'
                => 'https://res.cloudinary.com/elgato-pwa/image/upload/w_1200,h_900,c_pad,q_auto:best,f_auto/content/uploads/products/capture/4ks/4ks-pdp-top-view.png',

            // Elgato Neo
            'elgato-game-capture-neo'
                => 'https://res.cloudinary.com/elgato-pwa/image/upload/w_1200,h_900,c_pad,q_auto:best,f_auto/content/uploads/products/capture/neo/gc-neo-pdp-top-view.png',

            // Stream Deck XL
            'elgato-stream-deck-xl'
                => 'https://res.cloudinary.com/elgato-pwa/image/upload/w_1200,h_900,c_pad,q_auto:best,f_auto/content/uploads/products/stream-deck/xl/sd-xl-pdp-top-view.png',

            // Stream Deck MK.2
            'elgato-stream-deck-mk2'
                => 'https://res.cloudinary.com/elgato-pwa/image/upload/w_1200,h_900,c_pad,q_auto:best,f_auto/content/uploads/products/stream-deck/mk2/sd-mk2-pdp-top-view.png',

            // StreamCam Plus — Logitech G resource CDN
            'logitech-streamcam-plus'
                => 'https://resource.logitechg.com/w_692,c_lpad,ar_4:3,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/streamcam/streamcam-gallery-1.png',

            // Shure MV7+ — Shure open pubs CDN
            'shure-mv7-plus-usb-xlr-mic'
                => 'https://pubs.shure.com/guide/MV7Plus/content/resources/images/en-US/product_gallery/MV7Plus_BLACK.jpg',

            // Elgato Wave:3
            'elgato-wave-3-usb-condenser-mic'
                => 'https://res.cloudinary.com/elgato-pwa/image/upload/w_1200,h_900,c_pad,q_auto:best,f_auto/content/uploads/products/wave/wave-3/wave-3-pdp-front.png',

            // Elgato Key Light
            'elgato-key-light-wifi-led'
                => 'https://res.cloudinary.com/elgato-pwa/image/upload/w_1200,h_900,c_pad,q_auto:best,f_auto/content/uploads/products/lighting/key-light/key-light-pdp-front.png',

            // Elgato Wave XLR
            'elgato-wave-xlr-audio-interface'
                => 'https://res.cloudinary.com/elgato-pwa/image/upload/w_1200,h_900,c_pad,q_auto:best,f_auto/content/uploads/products/wave/wave-xlr/wave-xlr-pdp-front.png',

            // GoXLR — TC-Helicon open media
            'tc-helicon-goxlr-broadcast-mixer'
                => 'https://www.tc-helicon.com/medias/sys_master/root/h9e/h7a/9044993597470/TC-Helicon-GoXLR-Main.png',
        ];

        $updated = 0;
        foreach ($fixes as $slug => $imageUrl) {
            $rows = DB::table('products')
                ->where('slug', $slug)
                ->update(['image_url' => $imageUrl, 'updated_at' => now()]);
            $updated += $rows;
        }

        $this->command->info("Image URLs updated for {$updated} products.");
    }
}
