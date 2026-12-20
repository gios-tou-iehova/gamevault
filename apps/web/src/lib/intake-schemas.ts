export interface IntakeField {
  key: string;
  label: string;
  type: "text" | "email" | "select" | "textarea" | "url";
  placeholder?: string;
  options?: string[];
  required: boolean;
  helper?: string;
}

export interface ProductIntakeSchema {
  profileCode: string;
  profileTitle: string;
  profileNote: string;
  fields: IntakeField[];
}

export function getProductIntakeSchema(product: {
  name: string;
  slug: string;
  category: string;
  product_type: string;
  platform?: string | null;
}): ProductIntakeSchema {
  const isPhysical = product.product_type?.toLowerCase() === "physical";
  const text = `${product.name} ${product.slug} ${product.category}`.toLowerCase();

  if (isPhysical) {
    return {
      profileCode: "PHY-SHIP-01",
      profileTitle: "PHYSICAL HARDWARE DISPATCH DETAILS",
      profileNote:
        "Provide verified recipient, courier phone, shipping destination, and power standard.",
      fields: [
        {
          key: "recipient_name",
          label: "FULL RECIPIENT NAME",
          type: "text",
          placeholder: "Alex Mercer",
          required: true,
        },
        {
          key: "phone_number",
          label: "COURIER CONTACT PHONE",
          type: "text",
          placeholder: "+1 310 555 0194",
          required: true,
        },
        {
          key: "shipping_address",
          label: "STREET ADDRESS & APARTMENT / SUITE",
          type: "text",
          placeholder: "742 Evergreen Terrace, Suite 4B",
          required: true,
        },
        {
          key: "city_state_postal",
          label: "CITY / STATE / POSTAL CODE",
          type: "text",
          placeholder: "Los Angeles, CA 90001",
          required: true,
        },
        {
          key: "country",
          label: "DESTINATION COUNTRY",
          type: "text",
          placeholder: "United States",
          required: true,
        },
        {
          key: "power_standard",
          label: "POWER PLUG / VOLTAGE STANDARD",
          type: "select",
          options: [
            "US / North America (110V Type B)",
            "UK (230V Type G)",
            "EU (230V Type F)",
            "Universal / Not Applicable",
          ],
          required: true,
        },
      ],
    };
  }

  // 1. World of Warcraft (Battle.net only)
  if (text.includes("world-of-warcraft") || text.includes("world of warcraft")) {
    return {
      profileCode: "DIG-WOW-BNET",
      profileTitle: "BATTLE.NET & WORLD OF WARCRAFT DETAILS",
      profileNote:
        "Provide your Battle.net BattleTag and region so the expansion bundle activates on the correct account.",
      fields: [
        {
          key: "battletag",
          label: "BATTLE.NET BATTLETAG",
          type: "text",
          placeholder: "AlexMercer#1492",
          required: true,
        },
        {
          key: "battlenet_region",
          label: "BATTLE.NET REGION",
          type: "select",
          options: [
            "Americas & Oceania (US)",
            "Europe (EU)",
            "Korea (KR)",
            "Taiwan (TW)",
          ],
          required: true,
        },
        {
          key: "character_realm",
          label: "CHARACTER NAME & REALM (FOR BOOSTS / EXTRAS)",
          type: "text",
          placeholder: "e.g. Thrall - Area 52 (Horde)",
          required: true,
        },
        {
          key: "delivery_email",
          label: "BATTLE.NET RECEIPT & KEY EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 2. Destiny 2
  if (text.includes("destiny-2") || text.includes("destiny 2")) {
    return {
      profileCode: "DIG-D2-BUNGIE",
      profileTitle: "DESTINY 2 & BUNGIE ACTIVATION DETAILS",
      profileNote:
        "Confirm your Bungie Name and target storefront platform (expansions are platform-licensed).",
      fields: [
        {
          key: "bungie_name",
          label: "BUNGIE NAME (WITH #TAG)",
          type: "text",
          placeholder: "Guardian#4821",
          required: true,
        },
        {
          key: "target_platform",
          label: "TARGET PLATFORM",
          type: "select",
          options: [
            "Steam (PC)",
            "Epic Games Store (PC)",
            "PlayStation 5 / PS4",
            "Xbox Series X|S / Xbox One",
          ],
          required: true,
        },
        {
          key: "storefront_region",
          label: "STOREFRONT REGION",
          type: "select",
          options: ["North America (US/CA)", "Europe (EU)", "United Kingdom (UK)", "Global"],
          required: true,
        },
        {
          key: "delivery_email",
          label: "KEY DELIVERY EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 3. The Sims 4
  if (text.includes("sims-4") || text.includes("sims 4")) {
    return {
      profileCode: "DIG-SIMS4-EA",
      profileTitle: "THE SIMS 4 EXPANSION COLLECTION DETAILS",
      profileNote:
        "Specify your EA App / Steam platform and which Expansion or Game Packs you want included.",
      fields: [
        {
          key: "ea_or_steam_id",
          label: "EA APP ID OR STEAM PROFILE NAME",
          type: "text",
          placeholder: "SimBuilder99",
          required: true,
        },
        {
          key: "drm_platform",
          label: "OWNED BASE GAME PLATFORM",
          type: "select",
          options: ["EA App (PC / Mac)", "Steam (PC)", "PlayStation 5 / PS4", "Xbox Series X|S"],
          required: true,
        },
        {
          key: "desired_packs",
          label: "DESIRED EXPANSION PACKS IN COLLECTION",
          type: "textarea",
          placeholder: "e.g. Growing Together, Cottage Living, Seasons, Cats & Dogs, High School Years",
          required: true,
        },
        {
          key: "delivery_email",
          label: "KEY DELIVERY EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 4. Flight Simulator / Train Simulator / Assetto Corsa
  if (
    text.includes("msfs") ||
    text.includes("flight-simulator") ||
    text.includes("train-simulator") ||
    text.includes("assetto-corsa")
  ) {
    return {
      profileCode: "DIG-SIM-DLC",
      profileTitle: "SIMULATOR ADD-ON & COLLECTION DETAILS",
      profileNote:
        "Confirm your simulator platform and specific aircraft, routes, or car/track packs.",
      fields: [
        {
          key: "sim_platform",
          label: "SIMULATOR PLATFORM",
          type: "select",
          options: text.includes("assetto")
            ? ["Steam (PC)", "PlayStation 5", "Xbox Series X|S"]
            : ["Steam (PC)", "Microsoft Store / Xbox (PC & Console)"],
          required: true,
        },
        {
          key: "storefront_region",
          label: "ACCOUNT REGION",
          type: "select",
          options: ["Global", "North America (US/CA)", "Europe (EU)", "United Kingdom (UK)"],
          required: true,
        },
        {
          key: "requested_addons",
          label: "SPECIFIC AIRCRAFT / ROUTES / CAR PACKS WANTED",
          type: "textarea",
          placeholder: "List preferred aircraft/scenery, rail routes, or GT/Formula car packs...",
          required: true,
        },
        {
          key: "delivery_email",
          label: "ACTIVATION KEY DELIVERY EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 5. PlayStation Plus Premium / Extra
  if (text.includes("playstation-plus") || text.includes("ps-plus")) {
    return {
      profileCode: "DIG-PSN-PLUS",
      profileTitle: "PLAYSTATION PLUS MEMBERSHIP DETAILS",
      profileNote:
        "PlayStation Plus vouchers are region-locked. Confirm your exact PSN Online ID and storefront country.",
      fields: [
        {
          key: "psn_online_id",
          label: "PSN ONLINE ID",
          type: "text",
          placeholder: "Exact PlayStation Network ID",
          required: true,
        },
        {
          key: "psn_region",
          label: "PSN ACCOUNT COUNTRY / REGION",
          type: "select",
          options: [
            "United States (US)",
            "United Kingdom (UK)",
            "Canada (CA)",
            "Europe (EU)",
            "Australia (AU)",
          ],
          required: true,
        },
        {
          key: "delivery_method",
          label: "DELIVERY FORMAT",
          type: "select",
          options: ["12-Month PSN Digital Voucher Code", "Direct PSN Account Renewal"],
          required: true,
        },
        {
          key: "delivery_email",
          label: "VOUCHER DELIVERY EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 6. CS2 Skins & Inventories
  if (text.includes("cs2") || text.includes("knife")) {
    return {
      profileCode: "DIG-CS2-TRADE",
      profileTitle: "STEAM CS2 TRADE OFFER DETAILS",
      profileNote:
        "Your Steam Trade URL must be valid and your Steam Inventory must be set to Public.",
      fields: [
        {
          key: "steam_trade_url",
          label: "STEAM TRADE OFFER URL",
          type: "url",
          placeholder: "https://steamcommunity.com/tradeoffer/new/?partner=123456&token=AbCdEfGh",
          required: true,
        },
        {
          key: "steam_profile_url",
          label: "STEAM PROFILE URL / STEAMID64",
          type: "url",
          placeholder: "https://steamcommunity.com/id/yourhandle",
          required: true,
        },
        {
          key: "skin_preference",
          label: "PREFERRED KNIFE / SKIN FINISH & FLOAT",
          type: "text",
          placeholder: "e.g. Karambit / Butterfly / M9 Bayonet (Factory New / Minimal Wear)",
          required: true,
        },
        {
          key: "discord_handle",
          label: "DISCORD HANDLE FOR TRADE PING",
          type: "text",
          placeholder: "@operative",
          required: true,
        },
      ],
    };
  }

  // 7. GTA Online (Accounts, Empire Setups, Shark Cards)
  if (text.includes("gta-online") || text.includes("gta online")) {
    return {
      profileCode: "DIG-GTAO-RSC",
      profileTitle: "GTA ONLINE & ROCKSTAR SOCIAL CLUB DETAILS",
      profileNote:
        "Provide your Rockstar Social Club ID and platform for GTA Online setup or transfer.",
      fields: [
        {
          key: "target_platform",
          label: "TARGET PLATFORM",
          type: "select",
          options: [
            "PC (Rockstar Launcher / Steam / Epic)",
            "PlayStation 5 (Enhanced)",
            "Xbox Series X|S (Enhanced)",
          ],
          required: true,
        },
        {
          key: "social_club_id",
          label: "ROCKSTAR SOCIAL CLUB ID / GAMERTAG / PSN",
          type: "text",
          placeholder: "Exact Social Club or Console ID",
          required: true,
        },
        {
          key: "discord_handle",
          label: "DISCORD HANDLE FOR COORDINATION",
          type: "text",
          placeholder: "@operative",
          required: true,
        },
        {
          key: "delivery_email",
          label: "DELIVERY & CREDENTIAL EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 8. FiveM (Server Setup, Framework, RP Characters)
  if (text.includes("fivem") || text.includes("gta-rp")) {
    return {
      profileCode: "DIG-FIVEM-DEV",
      profileTitle: "FIVEM SERVER & FRAMEWORK SPECIFICATIONS",
      profileNote:
        "Provide your Cfx.re handle, preferred RP framework, and server hosting environment.",
      fields: [
        {
          key: "cfx_handle",
          label: "CFX.RE / FIVEM FORUM HANDLE",
          type: "text",
          placeholder: "Your Cfx.re username",
          required: true,
        },
        {
          key: "framework",
          label: "TARGET RP FRAMEWORK",
          type: "select",
          options: ["QBCore", "Qbox (qbx_core)", "ESX Legacy", "Custom Standalone"],
          required: true,
        },
        {
          key: "server_os",
          label: "HOST SERVER OS",
          type: "select",
          options: ["Linux (Ubuntu / Debian VPS)", "Windows Server 2022", "txAdmin Managed Host"],
          required: true,
        },
        {
          key: "discord_handle",
          label: "DISCORD HANDLE",
          type: "text",
          placeholder: "@operative",
          required: true,
        },
        {
          key: "specifications",
          label: "EXACT PACKAGES / JOBS / MLO / EUP REQUIREMENTS",
          type: "textarea",
          placeholder: "List police/EMS scripts, custom cars, MLO interiors, or character requirements...",
          required: true,
        },
      ],
    };
  }

  // 9. Roblox Dev / Map Commissions vs Roblox Items/Robux/Accounts
  if (text.includes("roblox-multiplayer") || text.includes("map-commission")) {
    return {
      profileCode: "DIG-RBLX-STUDIO",
      profileTitle: "ROBLOX STUDIO GAME / MAP COMMISSION BRIEF",
      profileNote:
        "Provide your Roblox username/group and detailed map or gameplay mechanics brief.",
      fields: [
        {
          key: "roblox_username",
          label: "ROBLOX USERNAME / STUDIO GROUP",
          type: "text",
          placeholder: "@YourRobloxHandle",
          required: true,
        },
        {
          key: "discord_handle",
          label: "DISCORD HANDLE FOR MILESTONES",
          type: "text",
          placeholder: "@operative",
          required: true,
        },
        {
          key: "map_size_genre",
          label: "GAME GENRE & MAP SCALE",
          type: "select",
          options: [
            "Simulator / Tycoon Map (Medium)",
            "RPG / Open-World Terrain (Large)",
            "FPS / Combat Arena (Competitive)",
            "Roleplay City / Town (Large)",
          ],
          required: true,
        },
        {
          key: "specifications",
          label: "SYSTEMS, LUAU SCRIPTS & VISUAL STYLE",
          type: "textarea",
          placeholder: "Describe datastore, combat, UI, low-poly vs realistic style, and deadline...",
          required: true,
        },
      ],
    };
  }

  if (text.includes("roblox") || text.includes("robux")) {
    return {
      profileCode: "DIG-RBLX-VAULT",
      profileTitle: "ROBLOX ACCOUNT & ITEM DELIVERY DETAILS",
      profileNote:
        "Limited items require Roblox Premium on the receiving account for official trade delivery.",
      fields: [
        {
          key: "roblox_username",
          label: "EXACT ROBLOX USERNAME",
          type: "text",
          placeholder: "@YourRobloxUsername",
          required: true,
        },
        {
          key: "roblox_user_id",
          label: "ROBLOX NUMERIC USER ID (PROFILE URL)",
          type: "text",
          placeholder: "e.g. 123456789",
          required: true,
        },
        {
          key: "discord_handle",
          label: "DISCORD HANDLE",
          type: "text",
          placeholder: "@operative",
          required: true,
        },
        {
          key: "delivery_email",
          label: "RECEIPT & DELIVERY EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 10. Fortnite
  if (text.includes("fortnite") || text.includes("v-bucks")) {
    return {
      profileCode: "DIG-EPIC-FN",
      profileTitle: "FORTNITE & EPIC GAMES DELIVERY DETAILS",
      profileNote:
        "Provide your exact Epic Games Display Name and platform for gifting or bundle delivery.",
      fields: [
        {
          key: "epic_display_name",
          label: "EPIC GAMES DISPLAY NAME",
          type: "text",
          placeholder: "Exact Epic ID",
          required: true,
        },
        {
          key: "target_platform",
          label: "PRIMARY PLATFORM",
          type: "select",
          options: ["PC (Epic Games)", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch"],
          required: true,
        },
        {
          key: "discord_handle",
          label: "DISCORD HANDLE",
          type: "text",
          placeholder: "@operative",
          required: true,
        },
        {
          key: "delivery_email",
          label: "DELIVERY EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 11. Minecraft
  if (text.includes("minecraft")) {
    return {
      profileCode: "DIG-MC-MOJANG",
      profileTitle: "MINECRAFT EDITION & ACCOUNT DETAILS",
      profileNote:
        "Confirm whether you play Minecraft Java or Bedrock Edition and your exact username.",
      fields: [
        {
          key: "minecraft_edition",
          label: "MINECRAFT EDITION",
          type: "select",
          options: ["Java Edition (PC/Mac)", "Bedrock Edition (Windows / Console / Mobile)"],
          required: true,
        },
        {
          key: "minecraft_username",
          label: "MINECRAFT USERNAME / XBOX GAMERTAG",
          type: "text",
          placeholder: "Exact in-game username",
          required: true,
        },
        {
          key: "delivery_email",
          label: "DELIVERY & TRANSFER EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 12. MMORPG High-Level Accounts
  if (text.includes("mmorpg")) {
    return {
      profileCode: "DIG-MMO-ACCT",
      profileTitle: "MMORPG ACCOUNT PREFERENCES",
      profileNote:
        "Specify your target MMORPG title, server region, and preferred class/role.",
      fields: [
        {
          key: "mmorpg_title",
          label: "TARGET MMORPG GAME",
          type: "select",
          options: [
            "World of Warcraft",
            "Final Fantasy XIV",
            "The Elder Scrolls Online",
            "Old School RuneScape",
            "Lost Ark / Black Desert Online",
          ],
          required: true,
        },
        {
          key: "server_region",
          label: "SERVER / DATA CENTER REGION",
          type: "select",
          options: ["North America (NA)", "Europe (EU)", "Oceania (OCE)"],
          required: true,
        },
        {
          key: "desired_class_specs",
          label: "DESIRED CLASS, LEVEL & GEAR TIER",
          type: "text",
          placeholder: "e.g. Endgame Tank / Healer with raid-ready gear",
          required: true,
        },
        {
          key: "delivery_email",
          label: "SECURE HANDOFF EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 13. AAA Ultimate Edition & Season Pass Bundles
  if (
    product.category === "video-games" ||
    product.category === "dlcs-and-expansions"
  ) {
    return {
      profileCode: "DIG-KEY-04",
      profileTitle: "GAME EDITION / SEASON PASS DETAILS",
      profileNote:
        "Enter the exact game title you want and your preferred storefront/DRM.",
      fields: [
        {
          key: "requested_game_title",
          label: "EXACT GAME TITLE REQUESTED",
          type: "text",
          placeholder: "e.g. Call of Duty: Black Ops 6 Vault Edition / Elden Ring Shadow of the Erdtree",
          required: true,
        },
        {
          key: "drm_platform",
          label: "PREFERRED STOREFRONT / DRM",
          type: "select",
          options: [
            "Steam (PC)",
            "PlayStation Store (PS5)",
            "Xbox / Microsoft Store",
            "Battle.net (PC)",
            "Epic Games Store (PC)",
          ],
          required: true,
        },
        {
          key: "account_region",
          label: "STOREFRONT REGION",
          type: "select",
          options: ["Global", "North America (US/CA)", "Europe (EU)", "United Kingdom (UK)"],
          required: true,
        },
        {
          key: "delivery_email",
          label: "ACTIVATION KEY DELIVERY EMAIL",
          type: "email",
          placeholder: "member@gamevault.gg",
          required: true,
        },
      ],
    };
  }

  // 14. Unity & 3D Game-Dev Assets
  if (
    text.includes("unity") ||
    text.includes("polygon") ||
    text.includes("poly-pro") ||
    text.includes("low-poly") ||
    text.includes("city-generator") ||
    text.includes("japanese-city") ||
    text.includes("open-world-environment") ||
    text.includes("weapon-model") ||
    text.includes("motion-capture") ||
    text.includes("procedural-world")
  ) {
    return {
      profileCode: "DIG-UNITY-05",
      profileTitle: "3D ASSET & ENGINE LICENSE DETAILS",
      profileNote:
        "Provide your Unity ID / engine email and target render pipeline for asset delivery.",
      fields: [
        {
          key: "unity_account_email",
          label: "UNITY ID / ENGINE ACCOUNT EMAIL",
          type: "email",
          placeholder: "studio@gamedev.io",
          required: true,
        },
        {
          key: "organization_name",
          label: "STUDIO / ORGANIZATION SEAT NAME",
          type: "text",
          placeholder: "Vault Interactive LLC",
          required: true,
        },
        {
          key: "target_render_pipeline",
          label: "TARGET ENGINE & RENDER PIPELINE",
          type: "select",
          options: [
            "Unity URP (Universal Render Pipeline)",
            "Unity HDRP (High Definition)",
            "Unity Built-in RP",
            "Unreal Engine 5 (FBX / GLTF)",
          ],
          required: true,
        },
      ],
    };
  }

  // 15. Backend / Database / Website / Esports / QA / Trailer / Animation / Modding
  return {
    profileCode: "DIG-DEV-PRO",
    profileTitle: "PROJECT & DELIVERY SPECIFICATIONS",
    profileNote:
      "Provide your contact handle, target platform/stack, and exact project deliverables.",
    fields: [
      {
        key: "discord_handle",
        label: "DISCORD HANDLE (FOR LIVE UPDATES)",
        type: "text",
        placeholder: "@yourhandle",
        required: true,
      },
      {
        key: "delivery_email",
        label: "PROJECT DELIVERY & REPO EMAIL",
        type: "email",
        placeholder: "studio@gamevault.gg",
        required: true,
      },
      {
        key: "target_stack",
        label: "TARGET ENGINE / TECH STACK / GAME",
        type: "text",
        placeholder: "e.g. Unreal Engine 5, Unity + PostgreSQL, Next.js, or Esports Roster",
        required: true,
      },
      {
        key: "specifications",
        label: "SCOPE, DELIVERABLES & TIMELINE",
        type: "textarea",
        placeholder: "Describe exact features, CCU targets, art style, or milestones...",
        required: true,
      },
    ],
  };
}
