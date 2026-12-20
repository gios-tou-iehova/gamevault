<?php

namespace Tests\Feature;

use App\Models\Product;
use Database\Seeders\MarketplaceCategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MarketplaceTest extends TestCase
{
    use RefreshDatabase;

    public function test_categories_can_be_filtered_by_digital_and_physical_marketplace(): void
    {
        $this->seed(MarketplaceCategorySeeder::class);

        $digitalResponse = $this->getJson('/api/categories?marketplace_type=digital');
        $digitalResponse->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonCount(6, 'data');

        $physicalResponse = $this->getJson('/api/categories?marketplace_type=physical');
        $physicalResponse->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonCount(18, 'data');

        $this->seed(\Database\Seeders\PhysicalCatalogSeeder::class);
        $seededProducts = $this->getJson('/api/products?product_type=physical&per_page=200');
        $seededProducts->assertOk()->assertJsonCount(50, 'data.data');
    }

    public function test_products_endpoint_separates_digital_and_physical_with_search_filter_and_sort(): void
    {
        Product::create([
            'name' => 'Alpha Digital Title',
            'slug' => 'alpha-digital-title',
            'category' => 'video-games',
            'product_type' => 'digital',
            'platform' => 'PC',
            'price' => 40.00,
            'currency' => 'USD',
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Beta Digital Key',
            'slug' => 'beta-digital-key',
            'category' => 'digital-codes',
            'product_type' => 'digital',
            'platform' => 'PS5',
            'price' => 15.00,
            'currency' => 'USD',
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Pro Physical Headset',
            'slug' => 'pro-physical-headset',
            'category' => 'headsets',
            'product_type' => 'physical',
            'platform' => 'Multi',
            'price' => 120.00,
            'currency' => 'USD',
            'stock' => 5,
            'is_active' => true,
        ]);

        $digital = $this->getJson('/api/products?product_type=digital&sort=price_asc');
        $digital->assertOk()->assertJsonCount(2, 'data.data');
        $this->assertSame('beta-digital-key', $digital->json('data.data.0.slug'));

        $physical = $this->getJson('/api/products?product_type=physical&category=headsets&search=Headset');
        $physical->assertOk()->assertJsonCount(1, 'data.data');
        $this->assertSame('pro-physical-headset', $physical->json('data.data.0.slug'));
    }
}
