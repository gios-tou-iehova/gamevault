export type VaultCategory = "VISUAL" | "NON-VISUAL";

export interface PlateTheme {
  isLight: boolean;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  scrimStyle: string;
  pillBg: string;
}

export interface EditorialPlate {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  edition: string;
  year: string;
  category: VaultCategory | "HYBRID";
  image: string;
  video: string;
  quote: string;
  visualDrop: string;
  nonVisualDrop: string;
  priceFrom: string;
  platform?: string;
  tag?: string;
  targetHref?: string;
  secondaryHref?: string;
  ctaLabel?: string;
  theme: PlateTheme;
}

export type ReelGroup = "AAA" | "ARCHIVE" | "ROBLOX";

export interface ReelFrame {
  frame: string;
  title: string;
  tag: string;
  image: string;
  video?: string;
  plateId: string;
  group: ReelGroup;
  subtitle: string;
  description: string;
  platform: string;
  visualDrop: string;
  nonVisualDrop: string;
  priceFrom: string;
  targetHref: string;
  secondaryHref: string;
}

export interface VaultItem {
  sku: string;
  title: string;
  universe: string;
  category: VaultCategory;
  format: string;
  price: number;
  image: string;
  video?: string;
  description: string;
  badge: string;
}

export const EDITORIAL_PLATES: EditorialPlate[] = [
  {
    id: "tlou",
    index: "01",
    title: "THE LAST OF US",
    subtitle: "Part I & Part II Remastered",
    edition: "NAUGHTY DOG // ARCHIVE",
    year: "2026",
    category: "HYBRID",
    image: "/assets/games/the-last-of-us-part-2-4k.jpg",
    video: "/assets/videos/tlou-clip.mp4",
    quote: "When civilization fractures, only the artifacts endure.",
    visualDrop: "Firefly Collector Vinyl + Archival Print Folio",
    nonVisualDrop: "Instant Global PC / PS5 Digital Key + Survival Pack",
    priceFrom: "$49",
    theme: {
      isLight: false,
      textColor: "#FFFBEB",
      mutedColor: "rgba(255, 251, 235, 0.88)",
      accentColor: "#F59E0B",
      accentTextColor: "#140D02",
      borderColor: "rgba(245, 158, 11, 0.5)",
      scrimStyle:
        "linear-gradient(90deg, rgba(16,11,6,0.72) 0%, rgba(16,11,6,0.28) 55%, rgba(16,11,6,0.45) 100%)",
      pillBg: "rgba(20, 13, 4, 0.55)",
    },
  },
  {
    id: "gta6",
    index: "02",
    title: "GRAND THEFT AUTO VI",
    subtitle: "Welcome to Leonida & Vice City",
    edition: "ROCKSTAR GAMES // PRE-RELEASE VAULT",
    year: "2026",
    category: "HYBRID",
    image: "/assets/games/gta-vi-poster.jpg",
    video: "/assets/videos/gta-vi-clip.mp4",
    quote: "High-stakes excess. Speed, neon rain, and syndicate currency.",
    visualDrop: "Vice Edition Collector Case & Steelbook",
    nonVisualDrop: "Priority Launch Allocation + In-Game Syndicate Credits",
    priceFrom: "$69",
    theme: {
      isLight: false,
      textColor: "#FFFFFF",
      mutedColor: "rgba(255, 240, 248, 0.9)",
      accentColor: "#FF3B8B",
      accentTextColor: "#FFFFFF",
      borderColor: "rgba(255, 59, 139, 0.55)",
      scrimStyle:
        "linear-gradient(90deg, rgba(24,6,28,0.76) 0%, rgba(24,6,28,0.32) 55%, rgba(24,6,28,0.5) 100%)",
      pillBg: "rgba(28, 8, 32, 0.62)",
    },
  },
  {
    id: "yotei",
    index: "03",
    title: "GHOST OF YŌTEI",
    subtitle: "1603 Ezo Frontier & Golden Ginkgo",
    edition: "SUCKER PUNCH // PLAYSTATION 5",
    year: "2026",
    category: "VISUAL",
    image: "/assets/games/ghost-of-yotei-official.jpg",
    video: "/assets/videos/ghost-of-yotei-clip.mp4",
    quote: "Steel forged beneath snow-crowned Mount Yōtei and drifting gold.",
    visualDrop: "Atsu Collector Mask + Brushed Steelbook",
    nonVisualDrop: "PS5 Digital Launch Edition + Deluxe Armor Pack",
    priceFrom: "$69",
    theme: {
      isLight: true,
      textColor: "#111827",
      mutedColor: "rgba(17, 24, 39, 0.86)",
      accentColor: "#C2410C",
      accentTextColor: "#FFFFFF",
      borderColor: "rgba(17, 24, 39, 0.35)",
      scrimStyle:
        "linear-gradient(90deg, rgba(248,247,242,0.78) 0%, rgba(248,247,242,0.22) 55%, rgba(248,247,242,0.58) 100%)",
      pillBg: "rgba(255, 255, 255, 0.72)",
    },
  },
  {
    id: "elden",
    index: "04",
    title: "ELDEN RING",
    subtitle: "Beneath the Golden Erdtree",
    edition: "SHADOW OF THE ERDTREE // FOLIO",
    year: "2026",
    category: "VISUAL",
    image: "/assets/games/elden-ring-4k.jpg",
    video: "/assets/videos/elden-ring-clip.mp4",
    quote: "Monumental dark fantasy forged in golden grace and ancient stone.",
    visualDrop: "1:6 Tarnished Collector Bust + Hardcover Compendium",
    nonVisualDrop: "Complete Edition Steam Key + Co-op Boss Carry Pass",
    priceFrom: "$59",
    theme: {
      isLight: false,
      textColor: "#FEFCE8",
      mutedColor: "rgba(254, 252, 232, 0.88)",
      accentColor: "#EAB308",
      accentTextColor: "#141102",
      borderColor: "rgba(234, 179, 8, 0.55)",
      scrimStyle:
        "linear-gradient(90deg, rgba(14,18,10,0.72) 0%, rgba(14,18,10,0.24) 55%, rgba(14,18,10,0.45) 100%)",
      pillBg: "rgba(16, 20, 11, 0.58)",
    },
  },
  {
    id: "cyber",
    index: "05",
    title: "CYBERPUNK 2077",
    subtitle: "Night City & Phantom Liberty",
    edition: "CD PROJEKT RED // NIGHT CITY",
    year: "2026",
    category: "NON-VISUAL",
    image: "/assets/games/cyberpunk-2077-4k.jpg",
    video: "/assets/videos/cyberpunk-2077-clip.mp4",
    quote: "Pure high-contrast neon reflection in the rain-slicked megacity.",
    visualDrop: "Arasaka Desk Mat & Mechanical Keycap Set",
    nonVisualDrop: "Ultimate Digital Key + Custom 4K Shader Pack",
    priceFrom: "$34",
    theme: {
      isLight: false,
      textColor: "#F0FDFA",
      mutedColor: "rgba(240, 253, 250, 0.88)",
      accentColor: "#06B6D4",
      accentTextColor: "#04161A",
      borderColor: "rgba(6, 182, 212, 0.55)",
      scrimStyle:
        "linear-gradient(90deg, rgba(8,14,20,0.74) 0%, rgba(8,14,20,0.26) 55%, rgba(8,14,20,0.5) 100%)",
      pillBg: "rgba(8, 16, 24, 0.6)",
    },
  },
  {
    id: "forza",
    index: "06",
    title: "FORZA HORIZON 5",
    subtitle: "Sunlit Hangar & Apex Speed",
    edition: "PLAYGROUND GAMES // 4K SHOWCASE",
    year: "2026",
    category: "NON-VISUAL",
    image: "/assets/games/forza-horizon-5-4k.jpg",
    video: "/assets/videos/forza-horizon-5-clip.mp4",
    quote: "Golden-hour engineering across Mexico's canyons and coastal highways.",
    visualDrop: "Apex Horizon Poster Folio + Scale Model",
    nonVisualDrop: "Premium Edition Global Key + All Car Packs",
    priceFrom: "$39",
    theme: {
      isLight: false,
      textColor: "#FFFFFF",
      mutedColor: "rgba(255, 247, 237, 0.9)",
      accentColor: "#FB923C",
      accentTextColor: "#1A0A00",
      borderColor: "rgba(251, 146, 60, 0.55)",
      scrimStyle:
        "linear-gradient(90deg, rgba(22,12,6,0.74) 0%, rgba(22,12,6,0.24) 55%, rgba(22,12,6,0.42) 100%)",
      pillBg: "rgba(24, 12, 5, 0.58)",
    },
  },
  {
    id: "rdr2",
    index: "07",
    title: "RED DEAD II",
    subtitle: "Frontier Waters & Outlaw Steel",
    edition: "ROCKSTAR GAMES // COLLECTOR PRINT",
    year: "2026",
    category: "VISUAL",
    image: "/assets/games/rdr2-4k.jpg",
    video: "/assets/videos/rdr2-clip.mp4",
    quote: "Seventy-millimeter outlaw cinema pressed onto heavy archival stock.",
    visualDrop: "Numbered Giclée Print (24×36\") + Brass Badge Replica",
    nonVisualDrop: "Ultimate Edition Key + Outlaw Gold Bar Bundle",
    priceFrom: "$29",
    theme: {
      isLight: false,
      textColor: "#F0F9FF",
      mutedColor: "rgba(240, 249, 255, 0.88)",
      accentColor: "#38BDF8",
      accentTextColor: "#061826",
      borderColor: "rgba(56, 189, 248, 0.55)",
      scrimStyle:
        "linear-gradient(90deg, rgba(7,15,28,0.72) 0%, rgba(7,15,28,0.25) 55%, rgba(7,15,28,0.45) 100%)",
      pillBg: "rgba(7, 15, 28, 0.58)",
    },
  },
];

export const REEL_FRAMES_TOP: ReelFrame[] = [
  {
    frame: "FRAME 01A",
    title: "THE LAST OF US PART I",
    tag: "4K ARCHIVE",
    image: "/assets/games/the-last-of-us-part-1-4k.jpg",
    plateId: "tlou",
    group: "AAA",
    subtitle: "Rebuilt from the Ground Up for PS5 & PC",
    description:
      "Experience Joel and Ellie's unforgettable journey across a fractured America with native 4K visuals, DualSense haptics, and instant global key fulfillment.",
    platform: "PS5 · PC",
    visualDrop: "PS5 Pro 2TB Console + 4K OLED Display Bundle",
    nonVisualDrop: "AAA Ultimate Edition Global Key + Survival Pack",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/marketplace/physical",
  },
  {
    frame: "FRAME 02B",
    title: "GRAND THEFT AUTO VI",
    tag: "LEONIDA DROP",
    image: "/assets/games/gta-vi-official.jpg",
    video: "/assets/videos/gta-vi-clip.mp4",
    plateId: "gta6",
    group: "AAA",
    subtitle: "Welcome to Leonida & Vice City",
    description:
      "Priority launch allocation for Rockstar's flagship open-world epic—paired with verified digital delivery and high-refresh 4K hardware recommendations.",
    platform: "PS5 · XBOX SERIES X · PC",
    visualDrop: "PS5 Pro Complete Setup + 4K 240Hz QD-OLED Monitor",
    nonVisualDrop: "AAA Ultimate Edition Allocation + GTA Online Starter",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/ps5-pro-complete-setup-disc-stand",
  },
  {
    frame: "FRAME 03C",
    title: "GRAND THEFT AUTO V",
    tag: "ENHANCED 4K",
    image: "/assets/games/gta-v-4k.jpg",
    plateId: "gta6",
    group: "AAA",
    subtitle: "Los Santos & Blaine County Enhanced",
    description:
      "Ray-traced reflections, 60fps performance mode, and complete FiveM / GTA RP framework support for custom multiplayer servers.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "Mid-Range RTX 4070 / 5070 1440p Gaming Tower",
    nonVisualDrop: "Custom GTA RP Framework & FiveM Server Setup",
    priceFrom: "$88.99",
    targetHref: "/products/fivem-premium-server-setup",
    secondaryHref: "/marketplace/digital",
  },
  {
    frame: "FRAME 04D",
    title: "GTA ONLINE",
    tag: "EMPIRE BUNDLE",
    image: "/assets/games/gta-online-official.jpg",
    plateId: "gta6",
    group: "AAA",
    subtitle: "Kosatka, Agency & Nightclub Endgame",
    description:
      "Skip the early grind with verified GTA Online Empire Starter setups, endgame estates, and custom FiveM RP character packages.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "SCUF Envision Pro Wireless Controller",
    nonVisualDrop: "GTA Online: Empire Starter Setup (Kosatka + Agency)",
    priceFrom: "$169.99",
    targetHref: "/products/gta-online-empire-starter-setup",
    secondaryHref: "/products/gta-online-full-endgame-estate-setup",
  },
  {
    frame: "FRAME 05E",
    title: "RED DEAD REDEMPTION II",
    tag: "4K CINEMA",
    image: "/assets/games/rdr2-4k.jpg",
    video: "/assets/videos/rdr2-clip.mp4",
    plateId: "rdr2",
    group: "AAA",
    subtitle: "Arthur Morgan & The Van der Linde Frontier",
    description:
      "Seventy-millimeter outlaw storytelling rendered in crisp 4K ultra-wide detail with verified Ultimate Edition access and PC hardware pairings.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "34-Inch Curved Ultrawide 1440p Gaming Monitor",
    nonVisualDrop: "AAA Ultimate Edition Digital Key + Outlaw Bonuses",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/gaming-monitor-34-inch-curved-ultrawide",
  },
  {
    frame: "FRAME 06F",
    title: "RED DEAD REDEMPTION",
    tag: "CLASSIC 4K",
    image: "/assets/games/rdr1-4k.jpg",
    plateId: "rdr2",
    group: "AAA",
    subtitle: "John Marston's Frontier Classic + Undead Nightmare",
    description:
      "The remastered Western masterpiece with native 4K resolution, 60fps unlock, and complete Undead Nightmare expansion.",
    platform: "PC · PS5 · SWITCH 2",
    visualDrop: "Nintendo Switch 2 Standard Console (Handheld / Docked)",
    nonVisualDrop: "Season Pass & Complete Franchise Digital Bundle",
    priceFrom: "$88.99",
    targetHref: "/products/season-pass-bundles-digital",
    secondaryHref: "/products/nintendo-switch-2-standard-console",
  },
  {
    frame: "FRAME 07G",
    title: "ELDEN RING",
    tag: "SHADOW OF ERDTREE",
    image: "/assets/games/elden-ring-4k.jpg",
    video: "/assets/videos/elden-ring-clip.mp4",
    plateId: "elden",
    group: "AAA",
    subtitle: "The Lands Between & Shadow of the Erdtree",
    description:
      "Conquer FromSoftware's monumental dark-fantasy RPG with complete expansion bundles, Steam Deck OLED portability, and high-end 4K GPUs.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "Steam Deck OLED 1TB Anti-Glare Edition",
    nonVisualDrop: "AAA Ultimate Edition + Season Pass Expansion Bundle",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/steam-deck-oled-1tb-etched-glass",
  },
  {
    frame: "FRAME 08H",
    title: "CYBERPUNK 2077",
    tag: "PATH TRACED 4K",
    image: "/assets/games/cyberpunk-2077-4k.jpg",
    video: "/assets/videos/cyberpunk-2077-clip.mp4",
    plateId: "cyber",
    group: "AAA",
    subtitle: "Night City & Phantom Liberty Ultimate",
    description:
      "Full ray-traced Overdrive mode through Night City—engineered for flagship RTX 5090 rigs, 4K OLED panels, and instant digital Ultimate keys.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "NVIDIA GeForce RTX 4090 / RTX 5090 Flagship GPU",
    nonVisualDrop: "AAA Ultimate Edition Key + Open-World Asset Pack",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/gpu-enthusiast-flagship-rtx-5090",
  },
  {
    frame: "FRAME 09I",
    title: "GHOST OF TSUSHIMA",
    tag: "DIRECTOR'S CUT",
    image: "/assets/games/ghost-of-tsushima-4k.jpg",
    plateId: "yotei",
    group: "AAA",
    subtitle: "Iki Island Expansion & Legends Mode",
    description:
      "Master the way of the Ghost across feudal Tsushima in unlocked ultrawide 4K with PlayStation Plus Extra & Premium catalog access.",
    platform: "PS5 · PC",
    visualDrop: "PlayStation 5 Standard Disc Edition (Slim 1TB)",
    nonVisualDrop: "PlayStation Plus Premium 12-Month Vault Pass",
    priceFrom: "$135.99",
    targetHref: "/products/playstation-plus-premium",
    secondaryHref: "/products/ps5-standard-disc-edition-slim-1tb",
  },
  {
    frame: "FRAME 10J",
    title: "GHOST OF YŌTEI",
    tag: "PS5 FEATURE",
    image: "/assets/games/ghost-of-yotei-official.jpg",
    video: "/assets/videos/ghost-of-yotei-clip.mp4",
    plateId: "yotei",
    group: "AAA",
    subtitle: "1603 Ezo Frontier & Golden Ginkgo",
    description:
      "Sucker Punch's next-generation samurai epic built from the ground up for PlayStation 5 Pro with 4K HDR wind physics and instant digital allocation.",
    platform: "PLAYSTATION 5",
    visualDrop: "PlayStation 5 Pro Base Console (2TB SSD)",
    nonVisualDrop: "PlayStation Plus Extra + Launch Digital Allocation",
    priceFrom: "$118.99",
    targetHref: "/products/playstation-plus-extra",
    secondaryHref: "/products/ps5-pro-base-console-2tb",
  },
];

export const REEL_FRAMES_BOTTOM: ReelFrame[] = [
  {
    frame: "ISSUE 04 // A",
    title: "CALL OF DUTY: MW III",
    tag: "4K TACTICAL",
    image: "/assets/games/cod-mw3-4k.jpg",
    plateId: "cyber",
    group: "ARCHIVE",
    subtitle: "Modern Warfare III Vault & Multiplayer",
    description:
      "High-frame-rate competitive multiplayer tuned for 360Hz–540Hz esports monitors, low-latency wireless controllers, and instant Season Pass drops.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "Esports 360Hz–540Hz Ultra-High Refresh Monitor",
    nonVisualDrop: "Season Pass & Tactical Vault Digital Bundle",
    priceFrom: "$88.99",
    targetHref: "/products/season-pass-bundles-digital",
    secondaryHref: "/products/gaming-monitor-esports-360hz-540hz",
  },
  {
    frame: "ISSUE 04 // B",
    title: "CALL OF DUTY: BO6",
    tag: "NON-VISUAL KEY",
    image: "/assets/games/cod-bo6-4k.jpg",
    plateId: "cyber",
    group: "ARCHIVE",
    subtitle: "Black Ops 6 Omnimovement & Zombies",
    description:
      "Omnidirectional combat across Campaign, Multiplayer, and Round-Based Zombies—backed by pro-grade headsets and instant Vault Edition keys.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "Corsair HS80 / Virtuoso Wireless Gaming Headset",
    nonVisualDrop: "AAA Ultimate Edition Global Digital Key",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/corsair-wireless-gaming-headset",
  },
  {
    frame: "ISSUE 04 // C",
    title: "CALL OF DUTY: BO7",
    tag: "NEXT-GEN VAULT",
    image: "/assets/games/cod-bo7-4k.jpg",
    plateId: "forza",
    group: "ARCHIVE",
    subtitle: "Black Ops 7 Next-Gen Operations",
    description:
      "Reserve next-generation Call of Duty Vault allocations alongside tournament-grade SCUF and Xbox Elite hardware.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "Xbox Elite Wireless Controller Series 2 – Core",
    nonVisualDrop: "AAA Ultimate Edition + Season Pass Bundle",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/xbox-elite-wireless-controller-series-2-core-white",
  },
  {
    frame: "ISSUE 04 // D",
    title: "FORZA HORIZON 5",
    tag: "4K SHOWCASE",
    image: "/assets/games/forza-horizon-5-4k.jpg",
    video: "/assets/videos/forza-horizon-5-clip.mp4",
    plateId: "forza",
    group: "ARCHIVE",
    subtitle: "Mexico Horizon Festival & Car Packs",
    description:
      "Blast across sun-drenched canyons and coastal highways in 4K 120Hz with full car-and-track sim collections and Xbox Series X hardware.",
    platform: "XBOX · PC · PS5",
    visualDrop: "Xbox Series X Special Edition (2TB Galaxy Black)",
    nonVisualDrop: "Car & Track Collections + Racing Sim Bundle",
    priceFrom: "$105.99",
    targetHref: "/products/assetto-corsa-car-track-collections",
    secondaryHref: "/products/xbox-series-x-special-edition-2tb-galaxy-black",
  },
  {
    frame: "ISSUE 04 // E",
    title: "MINECRAFT",
    tag: "MINECOINS + KEY",
    image: "/assets/games/minecraft-official.jpg",
    plateId: "yotei",
    group: "ARCHIVE",
    subtitle: "Java & Bedrock Premium Vault Collections",
    description:
      "Unlock verified Minecraft premium collections, custom worlds, RTX shader-ready PCs, and instant cross-platform Realm access.",
    platform: "PC · CONSOLE · MOBILE",
    visualDrop: "Entry-Level / Budget RTX 4060 Gaming Tower",
    nonVisualDrop: "Premium Minecraft Account-Related Collections",
    priceFrom: "$88.99",
    targetHref: "/products/minecraft-premium-account-collections",
    secondaryHref: "/marketplace/digital",
  },
  {
    frame: "ISSUE 04 // F",
    title: "FORTNITE",
    tag: "V-BUCKS VAULT",
    image: "/assets/games/fortnite-official.jpg",
    plateId: "gta6",
    group: "ARCHIVE",
    subtitle: "Collab Shop Takeover & Cosmetic Vault",
    description:
      "Dominate every season with Star Wars, Marvel, and Anime Collab Shop Takeover bundles plus rare cosmetic account collections.",
    platform: "PC · PS5 · XBOX · SWITCH 2",
    visualDrop: "Corsair K100 Air / Tactile Mechanical Keyboard",
    nonVisualDrop: "Fortnite: Collab Shop Takeover Bundle",
    priceFrom: "$152.99",
    targetHref: "/products/fortnite-collab-shop-takeover-bundle",
    secondaryHref: "/products/fortnite-cosmetic-account-collections",
  },
  {
    frame: "ISSUE 04 // G",
    title: "RESIDENT EVIL REQUIEM",
    tag: "CAPCOM ARCHIVE",
    image: "/assets/games/resident-evil-requiem-hd.jpg",
    plateId: "tlou",
    group: "ARCHIVE",
    subtitle: "Next-Gen Survival Horror on RE Engine",
    description:
      "Experience pitch-black OLED contrast and ray-traced survival horror tension—best paired with a 32-inch Dual-Mode WOLED display.",
    platform: "PS5 · PC · XBOX",
    visualDrop: "32-Inch Dual-Mode WOLED Monitor (4K 240Hz)",
    nonVisualDrop: "AAA Ultimate Edition Global Digital Key",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/32-inch-dual-mode-woled-gaming-monitor",
  },
  {
    frame: "ISSUE 04 // H",
    title: "GOD OF WAR RAGNARÖK",
    tag: "4K EDITION",
    image: "/assets/games/god-of-war-ragnarok-4k.jpg",
    plateId: "elden",
    group: "ARCHIVE",
    subtitle: "Nine Realms & Valhalla Expansion",
    description:
      "Journey across the Nine Realms with Kratos and Atreus in native 4K HDR—available via PlayStation Plus Premium and PS5 Slim bundles.",
    platform: "PS5 · PC",
    visualDrop: "PlayStation 5 Bundle Edition (Console + Game)",
    nonVisualDrop: "PlayStation Plus Premium 12-Month Membership",
    priceFrom: "$135.99",
    targetHref: "/products/playstation-plus-premium",
    secondaryHref: "/products/ps5-bundle-edition-console-game",
  },
  {
    frame: "ISSUE 04 // I",
    title: "MARVEL'S SPIDER-MAN 2",
    tag: "PC + PS5",
    image: "/assets/games/spider-man-2-hd.jpg",
    plateId: "cyber",
    group: "ARCHIVE",
    subtitle: "Peter Parker & Miles Morales — New York 4K",
    description:
      "Swing across ray-traced Manhattan with instant SSD fast-travel powered by PCIe Gen 4 NVMe Heatsink storage and PS5 Pro hardware.",
    platform: "PS5 · PC",
    visualDrop: "PCIe Gen 4 NVMe SSD w/ Heatsink (Samsung 990 Pro)",
    nonVisualDrop: "AAA Ultimate Edition Digital Key",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/ssd-pcie-gen4-nvme-heatsink-990-pro",
  },
  {
    frame: "ISSUE 04 // J",
    title: "ASSASSIN'S CREED SHADOWS",
    tag: "4K FEUDAL DROP",
    image: "/assets/games/assassins-creed-shadows-4k.jpg",
    plateId: "yotei",
    group: "ARCHIVE",
    subtitle: "Feudal Japan Dual-Protagonist Open World",
    description:
      "Infiltrate dynamic seasonal castles as Naoe and Yasuke with full 4K global illumination and Ultimate Edition digital fulfillment.",
    platform: "PC · PS5 · XBOX",
    visualDrop: "High-End 4K Graphics Card (RTX 4080 Super / 5080)",
    nonVisualDrop: "AAA Ultimate Edition + Season Pass Bundle",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/gpu-high-end-4k-rtx-4080-super",
  },
];

export const REEL_FRAMES_ROBLOX: ReelFrame[] = [
  {
    frame: "ROBLOX // 01",
    title: "ROBLOX PLATFORM",
    tag: "ROBUX CARDS",
    image: "/assets/games/roblox-official.jpg",
    plateId: "gta6",
    group: "ROBLOX",
    subtitle: "24,000 Robux Vault Packs & Limiteds",
    description:
      "Top up your Roblox balance with discounted 24,000 Robux packs, verified Limited collectibles (Valkyrie, Dominus, Fedora), and dev commissions.",
    platform: "ROBLOX · CROSS-PLAY",
    visualDrop: "Thin & Light Ultraportable Gaming Laptop",
    nonVisualDrop: "Roblox: 24,000 Robux Pack (22,500 + 1,500 Bonus)",
    priceFrom: "$169.99",
    targetHref: "/products/roblox-22500-robux-pack",
    secondaryHref: "/products/roblox-rare-item-collections",
  },
  {
    frame: "ROBLOX // 02",
    title: "BLOX FRUITS",
    tag: "FRUITS & PASSES",
    image: "/assets/games/roblox-blox-fruits.png",
    plateId: "forza",
    group: "ROBLOX",
    subtitle: "Permanent Fruits, Dark Blade & Sea 3 Vault",
    description:
      "Unlock high-tier Roblox game accounts, rare item collections, and Robux bundles ready for Permanent Kitsune, Dragon, and VIP game passes.",
    platform: "ROBLOX · PC · MOBILE",
    visualDrop: "Vault Pro Monolith Controller & Hardware Kit",
    nonVisualDrop: "Roblox Rare Item Collections & Game Accounts",
    priceFrom: "$88.99",
    targetHref: "/products/roblox-rare-item-collections",
    secondaryHref: "/products/roblox-22500-robux-pack",
  },
  {
    frame: "ROBLOX // 03",
    title: "BROOKHAVEN RP",
    tag: "VIP PASSES",
    image: "/assets/games/roblox-brookhaven.png",
    plateId: "yotei",
    group: "ROBLOX",
    subtitle: "Estates, Luxury Vehicles & Custom RP Maps",
    description:
      "Upgrade your Brookhaven RP experience with massive Robux top-ups, premium Roblox accounts, and custom map commissions.",
    platform: "ROBLOX · CROSS-PLAY",
    visualDrop: "Entry-Level / Budget Gaming Laptop",
    nonVisualDrop: "Roblox Premium Game Accounts & Robux Top-Up",
    priceFrom: "$88.99",
    targetHref: "/products/roblox-premium-game-accounts",
    secondaryHref: "/products/custom-game-and-roblox-map-commissions",
  },
  {
    frame: "ROBLOX // 04",
    title: "DOORS",
    tag: "KNOBS & REVIVES",
    image: "/assets/games/roblox-doors.png",
    plateId: "tlou",
    group: "ROBLOX",
    subtitle: "Hotel & Mines Horror Survival Vault",
    description:
      "Stock up on Robux for Revives, Knobs, and Modifiers—or commission your own custom multiplayer horror game on Roblox Studio.",
    platform: "ROBLOX · PC · CONSOLE",
    visualDrop: "Budget / Entry 1440p OLED Gaming Monitor",
    nonVisualDrop: "Roblox Multiplayer Game Development & Robux Pack",
    priceFrom: "$88.99",
    targetHref: "/products/roblox-multiplayer-game-development",
    secondaryHref: "/products/roblox-22500-robux-pack",
  },
  {
    frame: "ROBLOX // 05",
    title: "ADOPT ME!",
    tag: "PETS & BUNDLES",
    image: "/assets/games/roblox-adopt-me.png",
    plateId: "forza",
    group: "ROBLOX",
    subtitle: "Legendary Pets, Neon Bundles & Limiteds",
    description:
      "Acquire rare Roblox item collections, Limited hats, and instant 24,000 Robux packs with escrow-verified GameVault checkout.",
    platform: "ROBLOX · CROSS-PLAY",
    visualDrop: "Nintendo Switch 2 Launch Bundle",
    nonVisualDrop: "Roblox Limited: Valkyrie Helm & Rare Collections",
    priceFrom: "$131.99",
    targetHref: "/products/roblox-limited-valkyrie-helm",
    secondaryHref: "/products/roblox-rare-item-collections",
  },
  {
    frame: "ROBLOX // 06",
    title: "MURDER MYSTERY 2",
    tag: "GODLY ARCHIVE",
    image: "/assets/games/roblox-murder-mystery-2.png",
    plateId: "cyber",
    group: "ROBLOX",
    subtitle: "Godly Weapons, Chromas & Rare Knives",
    description:
      "Build an elite Murder Mystery 2 inventory with verified Roblox rare item collections and high-tier Limited collectibles.",
    platform: "ROBLOX · PC · MOBILE",
    visualDrop: "1440p QHD 240Hz IPS Gaming Monitor",
    nonVisualDrop: "Roblox Rare Item Collections & Dominus Limiteds",
    priceFrom: "$88.99",
    targetHref: "/products/roblox-rare-item-collections",
    secondaryHref: "/products/roblox-limited-dominus-frigidus",
  },
  {
    frame: "SPORTS // 07",
    title: "EA SPORTS FC 26",
    tag: "4K POINTS + KEY",
    image: "/assets/games/ea-sports-fc-26-4k.jpg",
    plateId: "forza",
    group: "ROBLOX",
    subtitle: "Ultimate Team & 4K 120Hz Pitch Action",
    description:
      "Kick off on flagship 4K 144Hz OLED TVs with Ultimate Edition allocations, Season Passes, and tournament-ready wireless controllers.",
    platform: "PS5 · XBOX · PC",
    visualDrop: "Flagship 4K 144Hz OLED Gaming TV (LG C4 / G4)",
    nonVisualDrop: "AAA Ultimate Edition + Season Pass Bundle",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/gaming-tv-flagship-4k-144hz-oled-lg-c4",
  },
  {
    frame: "VAULT // 08",
    title: "THE LAST OF US PART II",
    tag: "4K REMASTERED",
    image: "/assets/games/the-last-of-us-part-2-4k.jpg",
    video: "/assets/videos/tlou-clip.mp4",
    plateId: "tlou",
    group: "ROBLOX",
    subtitle: "No Return Roguelike Mode & 4K Remaster",
    description:
      "Play the critically acclaimed PS5 & PC Remaster with native 4K fidelity, Lost Levels, and instant GameVault digital key delivery.",
    platform: "PS5 · PC",
    visualDrop: "PlayStation 5 Digital Edition (Slim 1TB)",
    nonVisualDrop: "AAA Ultimate Edition Global Digital Key",
    priceFrom: "$96.99",
    targetHref: "/products/aaa-ultimate-edition-digital",
    secondaryHref: "/products/ps5-digital-edition-slim-1tb",
  },
  {
    frame: "VAULT // 09",
    title: "GTA VI POSTER",
    tag: "ROCKSTAR ART",
    image: "/assets/games/gta-vi-poster.jpg",
    video: "/assets/videos/gta-vi-clip.mp4",
    plateId: "gta6",
    group: "ROBLOX",
    subtitle: "Official Vice City Key Art & Collector Vault",
    description:
      "Iconic Leonida key art celebrating Rockstar's biggest release—explore matching GTA Online Endgame Estates and 4K Enthusiast PC rigs.",
    platform: "PS5 · XBOX · PC",
    visualDrop: "High-End Enthusiast 4K Tower (RTX 4090 / 5090)",
    nonVisualDrop: "GTA Online: Full Endgame Estate Setup",
    priceFrom: "$257.99",
    targetHref: "/products/gta-online-full-endgame-estate-setup",
    secondaryHref: "/products/gaming-pc-high-end-enthusiast-tower",
  },
];

export const ALL_REEL_FRAMES: ReelFrame[] = [
  ...REEL_FRAMES_TOP,
  ...REEL_FRAMES_BOTTOM,
  ...REEL_FRAMES_ROBLOX,
];

export function buildPlateFromReelFrame(item: ReelFrame): EditorialPlate {
  const basePlate =
    EDITORIAL_PLATES.find((p) => p.id === item.plateId) ?? EDITORIAL_PLATES[0];

  return {
    ...basePlate,
    id: `reel-${item.frame.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    index: item.frame,
    title: item.title,
    subtitle: item.subtitle,
    edition: `${item.tag} // ${item.platform}`,
    year: "2026",
    image: item.image,
    video: item.video ?? "",
    quote: item.description,
    visualDrop: item.visualDrop,
    nonVisualDrop: item.nonVisualDrop,
    priceFrom: item.priceFrom,
    platform: item.platform,
    tag: item.tag,
    targetHref: item.targetHref,
    secondaryHref: item.secondaryHref,
    ctaLabel: "OPEN VERIFIED DROP",
  };
}

export const VAULT_CATALOG: VaultItem[] = [
  {
    sku: "GV-0101",
    title: "GTA VI — Leonida Syndicate Digital Vault",
    universe: "GRAND THEFT AUTO VI",
    category: "NON-VISUAL",
    format: "Digital // Priority Key + Currency Pack",
    price: 79,
    image: "/assets/games/gta-vi-poster.jpg",
    video: "/assets/videos/gta-vi-clip.mp4",
    description:
      "Official Rockstar Games allocation with verified global key dispatch and starter syndicate bankroll.",
    badge: "INSTANT DISPATCH",
  },
  {
    sku: "GV-0102",
    title: "GTA V & Online — Criminal Enterprise Vault",
    universe: "GTA V // GTA ONLINE",
    category: "NON-VISUAL",
    format: "Digital // Enhanced Key + Megalodon Card",
    price: 49,
    image: "/assets/games/gta-v-4k.jpg",
    description:
      "Grand Theft Auto V Enhanced PC key paired with verified GTA Online shark card bankroll delivery.",
    badge: "4K ENHANCED",
  },
  {
    sku: "GV-0103",
    title: "The Last of Us — Collector Archival Folio",
    universe: "THE LAST OF US",
    category: "VISUAL",
    format: "Physical // 180g Vinyl + 3 Art Prints",
    price: 115,
    image: "/assets/games/the-last-of-us-part-2-4k.jpg",
    video: "/assets/videos/tlou-clip.mp4",
    description:
      "Numbered full-color art prints paired with heavy gatefold soundtrack pressing in debossed slipcase.",
    badge: "EDITION OF 500",
  },
  {
    sku: "GV-0104",
    title: "Red Dead Redemption I & II — Frontier Steelbook",
    universe: "RED DEAD REDEMPTION",
    category: "VISUAL",
    format: "Physical // Collector Steelbook + Cloth Map",
    price: 68,
    image: "/assets/games/rdr1-4k.jpg",
    description:
      "Heavy-gauge collector steelbook covering both frontier epics with linen-textured western cartography.",
    badge: "COLLECTOR OBJECT",
  },
  {
    sku: "GV-0105",
    title: "Elden Ring — Shadow of the Erdtree Edition",
    universe: "ELDEN RING",
    category: "NON-VISUAL",
    format: "Digital // Steam Key + PDF Lore Atlas",
    price: 64,
    image: "/assets/games/elden-ring-4k.jpg",
    video: "/assets/videos/elden-ring-clip.mp4",
    description:
      "Instant region-free Steam activation plus high-resolution architectural boss & weapon archive.",
    badge: "4K KEY DROP",
  },
  {
    sku: "GV-0106",
    title: "Ghost of Yōtei — Collector Steelbook Edition",
    universe: "GHOST OF YŌTEI",
    category: "VISUAL",
    format: "Physical // Brushed Steel Case + Map",
    price: 74,
    image: "/assets/games/ghost-of-yotei-official.jpg",
    video: "/assets/videos/ghost-of-yotei-clip.mp4",
    description:
      "Heavy-gauge collector steelbook featuring Mount Yōtei artwork and linen-textured Ezo cartography.",
    badge: "PS5 COLLECTOR",
  },
  {
    sku: "GV-0107",
    title: "Call of Duty: Black Ops 7 & 6 — Tactical Bundle",
    universe: "CALL OF DUTY",
    category: "NON-VISUAL",
    format: "Digital // Cross-Gen Key + 5,000 COD Points",
    price: 89,
    image: "/assets/games/cod-bo7-4k.jpg",
    description:
      "Instant Activision/Steam activation with verified COD Points balance for Black Ops 7, BO6, and MWIII.",
    badge: "TACTICAL DROP",
  },
  {
    sku: "GV-0108",
    title: "Cyberpunk 2077 — Ultimate Night City Bundle",
    universe: "CYBERPUNK 2077",
    category: "NON-VISUAL",
    format: "Digital // Ultimate Key + Phantom Liberty",
    price: 42,
    image: "/assets/games/cyberpunk-2077-4k.jpg",
    video: "/assets/videos/cyberpunk-2077-clip.mp4",
    description:
      "Full Phantom Liberty digital license bundled with custom 4K HDR Reshade cinema presets.",
    badge: "NON-VISUAL BUNDLE",
  },
  {
    sku: "GV-0109",
    title: "Roblox Vault — Robux + Blox Fruits / DOORS Pass",
    universe: "ROBLOX EXPERIENCES",
    category: "NON-VISUAL",
    format: "Digital // 4,500 Robux + Experience Passes",
    price: 35,
    image: "/assets/games/roblox-official.jpg",
    description:
      "Instant digital Robux code with dedicated support for Blox Fruits, Brookhaven, DOORS, Adopt Me!, and MM2.",
    badge: "INSTANT ROBUX",
  },
  {
    sku: "GV-0110",
    title: "EA Sports FC 26 — Ultimate Pitch Edition",
    universe: "EA SPORTS FC",
    category: "NON-VISUAL",
    format: "Digital // Full Game + 4,600 FC Points",
    price: 75,
    image: "/assets/games/ea-sports-fc-26-4k.jpg",
    description:
      "Global digital license paired with immediate Ultimate Team FC Points delivery.",
    badge: "SPORTS VAULT",
  },
  {
    sku: "GV-0111",
    title: "Minecraft & Fortnite — Creator Vault Bundle",
    universe: "FORTNITE // MINECRAFT",
    category: "NON-VISUAL",
    format: "Digital // Minecoins + V-Bucks Top-Up",
    price: 29,
    image: "/assets/games/minecraft-official.jpg",
    description:
      "Verified instant currency top-up codes for Minecraft Marketplace packs and Fortnite V-Bucks.",
    badge: "TOP-UP DROP",
  },
  {
    sku: "GV-0112",
    title: "Resident Evil Requiem & Spider-Man 2 — Dual Folio",
    universe: "CAPCOM // INSOMNIAC",
    category: "VISUAL",
    format: "Physical // Collector Art Book + Lithographs",
    price: 94,
    image: "/assets/games/resident-evil-requiem-hd.jpg",
    description:
      "Hardcover concept art archive and numbered display prints celebrating iconic next-gen releases.",
    badge: "COLLECTOR PRINT",
  },
];
