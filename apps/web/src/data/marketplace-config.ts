export type MarketplaceType = "digital" | "physical";

export type SortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "name_asc"
  | "name_desc";

export interface MarketplaceCategoryDef {
  slug: string;
  name: string;
  marketplace_type: MarketplaceType;
  description: string;
  sort_order: number;
}

export interface ApiProduct {
  id: number;
  name: string;
  slug: string;
  sku?: string | null;
  description?: string | null;
  category: string;
  product_type: string;
  platform?: string | null;
  price: string | number;
  currency: string;
  stock?: number | null;
  image_url?: string | null;
}

export const DIGITAL_CATEGORIES: MarketplaceCategoryDef[] = [
  {
    slug: "video-games",
    name: "Video games",
    marketplace_type: "digital",
    description: "Full digital game keys and instant platform activations.",
    sort_order: 1,
  },
  {
    slug: "dlcs-and-expansions",
    name: "DLCs and expansions",
    marketplace_type: "digital",
    description: "Story expansions, season passes, and add-on content.",
    sort_order: 2,
  },
  {
    slug: "gaming-subscriptions-and-memberships",
    name: "Gaming subscriptions and memberships",
    marketplace_type: "digital",
    description: "Monthly and annual memberships for console and PC networks.",
    sort_order: 3,
  },
  {
    slug: "game-currencies-and-top-ups",
    name: "Game currencies and top-ups",
    marketplace_type: "digital",
    description: "In-game wallet top-ups, points, and virtual currencies.",
    sort_order: 4,
  },
  {
    slug: "digital-codes",
    name: "Digital codes",
    marketplace_type: "digital",
    description: "Redeemable digital vouchers and platform activation codes.",
    sort_order: 5,
  },
  {
    slug: "digital-gaming-services-and-items",
    name: "Digital gaming services and items",
    marketplace_type: "digital",
    description: "Digital packs, in-game items, and specialized player services.",
    sort_order: 6,
  },
];

export const PHYSICAL_CATEGORIES: MarketplaceCategoryDef[] = [
  {
    slug: "gaming-pc",
    name: "Gaming PC",
    marketplace_type: "physical",
    description: "Entry-level, mid-range, 4K enthusiast, SFF mini, and custom liquid-cooled towers ($800–$6,000+).",
    sort_order: 1,
  },
  {
    slug: "gaming-laptop",
    name: "Gaming Laptop",
    marketplace_type: "physical",
    description: "Budget, mid-range performance, thin & light ultraportable, and 18-inch desktop replacements ($750–$4,500+).",
    sort_order: 2,
  },
  {
    slug: "playstation-5",
    name: "PlayStation 5",
    marketplace_type: "physical",
    description: "PS5 Slim Digital Edition, Standard Disc Edition, and official game bundles ($450–$560).",
    sort_order: 3,
  },
  {
    slug: "playstation-5-pro",
    name: "PlayStation 5 Pro",
    marketplace_type: "physical",
    description: "PS5 Pro 2TB Digital console and complete setup with detachable Disc Drive & stand ($700–$810).",
    sort_order: 4,
  },
  {
    slug: "xbox-series-x",
    name: "Xbox Series X",
    marketplace_type: "physical",
    description: "Xbox Series X 1TB Digital Robot White, 1TB Carbon Black, and 2TB Galaxy Black ($450–$600).",
    sort_order: 5,
  },
  {
    slug: "xbox-series-s",
    name: "Xbox Series S",
    marketplace_type: "physical",
    description: "Compact all-digital Xbox Series S in 512GB and 1TB editions ($300–$350).",
    sort_order: 6,
  },
  {
    slug: "nintendo-switch-2",
    name: "Nintendo Switch 2",
    marketplace_type: "physical",
    description: "Nintendo Switch 2 hybrid console and launch game bundles ($450–$500).",
    sort_order: 7,
  },
  {
    slug: "steam-deck-oled",
    name: "Steam Deck OLED",
    marketplace_type: "physical",
    description: "Steam Deck OLED 512GB, 1TB etched glass, and Limited Edition translucent handhelds ($550–$750).",
    sort_order: 8,
  },
  {
    slug: "gaming-monitor",
    name: "Gaming Monitor",
    marketplace_type: "physical",
    description: "1080p high-refresh, 1440p QHD, 34-inch curved ultrawide, and 360Hz–540Hz esports monitors ($150–$800).",
    sort_order: 9,
  },
  {
    slug: "4k-oled-gaming-monitor",
    name: "4K OLED Gaming Monitor",
    marketplace_type: "physical",
    description: "27\"/32\" 4K 240Hz QD-OLED, dual-mode WOLED 480Hz, and entry OLED panels ($500–$1,400).",
    sort_order: 10,
  },
  {
    slug: "gaming-television",
    name: "Gaming Television",
    marketplace_type: "physical",
    description: "4K 120Hz QLED and flagship 144Hz OLED gaming TVs from 42\" to 77\" ($500–$2,800).",
    sort_order: 11,
  },
  {
    slug: "graphics-card-gpu",
    name: "Graphics Card / GPU",
    marketplace_type: "physical",
    description: "1080p budget, 1440p mid-range, 4K high-end, and flagship RTX 4090 / 5090 GPUs ($200–$3,500).",
    sort_order: 12,
  },
  {
    slug: "gaming-ssd-storage",
    name: "Gaming SSD Storage",
    marketplace_type: "physical",
    description: "PCIe Gen 4 & Gen 5 NVMe M.2 drives, rugged portable SSDs, and Xbox expansion cards ($80–$500).",
    sort_order: 13,
  },
  {
    slug: "gaming-nas-storage-system",
    name: "Gaming NAS Storage System",
    marketplace_type: "physical",
    description: "2-bay, 4-bay, and all-flash NVMe NAS enclosures plus NAS-rated enterprise drives ($100–$900).",
    sort_order: 14,
  },
  {
    slug: "controllers-and-accessories",
    name: "Controllers and accessories",
    marketplace_type: "physical",
    description: "Pro Hall-effect gamepads, DualSense Edge, SCUF, Xbox Elite, racing wheels & accessories.",
    sort_order: 15,
  },
  {
    slug: "headsets",
    name: "Headsets",
    marketplace_type: "physical",
    description: "Wireless and studio-grade spatial gaming headsets.",
    sort_order: 16,
  },
  {
    slug: "keyboards-and-mice",
    name: "Keyboards and mice",
    marketplace_type: "physical",
    description: "Mechanical keyboards, CNC alloy keycaps, and precision gaming mice.",
    sort_order: 17,
  },
  {
    slug: "gaming-chairs-and-desks",
    name: "Gaming chairs and desks",
    marketplace_type: "physical",
    description: "Ergonomic seating and modular gaming desk setups.",
    sort_order: 18,
  },
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest Listings" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A – Z" },
  { value: "name_desc", label: "Name: Z – A" },
];

export const PRICE_RANGES = [
  { value: "", label: "All Prices", min: "", max: "" },
  { value: "under-300", label: "Under $300", min: "0", max: "299.99" },
  { value: "300-700", label: "$300 – $700", min: "300", max: "700" },
  { value: "700-1500", label: "$700 – $1,500", min: "700", max: "1500" },
  { value: "1500-plus", label: "$1,500+", min: "1500", max: "" },
];

export const PLATFORM_FILTERS = [
  { value: "", label: "All Platforms" },
  { value: "PC", label: "PC" },
  { value: "PS5", label: "PlayStation 5" },
  { value: "Xbox", label: "Xbox" },
  { value: "Nintendo", label: "Nintendo" },
  { value: "Multi", label: "Multi-Platform" },
];
