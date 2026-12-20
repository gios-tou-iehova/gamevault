import productVideosMap from "@/data/product-videos.json";

export interface ProductShowcaseMedia {
  videoUrl: string;
  clipLabel: string;
}

const EXACT_VIDEOS = productVideosMap as Record<
  string,
  { videoUrl: string; sourceTitle?: string }
>;

export function getProductShowcaseMedia(product: {
  name: string;
  slug: string;
  category: string;
  product_type: string;
}): ProductShowcaseMedia {
  const exact = EXACT_VIDEOS[product.slug];
  if (exact?.videoUrl) {
    const suffix =
      product.product_type?.toLowerCase() === "physical"
        ? "4K 3D SHOWCASE"
        : product.category === "video-games"
          ? "4K GAMEPLAY CLIP"
          : "DIGITAL SHOWCASE";
    return {
      videoUrl: exact.videoUrl,
      clipLabel: `${product.name.toUpperCase().slice(0, 38)} // ${suffix}`,
    };
  }

  const text = `${product.name} ${product.slug} ${product.category}`.toLowerCase();

  // Physical Hardware Categories
  if (text.includes("woled") || text.includes("ultragear") || text.includes("qd-oled") || text.includes("oled") && text.includes("monitor") || text.includes("4k-oled")) {
    return { videoUrl: "/assets/videos/showcase/lg-ultragear-oled.mp4", clipLabel: "4K OLED MONITOR SHOWCASE" };
  }
  if (text.includes("monitor") || text.includes("1440p") || text.includes("1080p") || text.includes("ultrawide") || text.includes("esports")) {
    return { videoUrl: "/assets/videos/showcase/lg-ultragear-oled.mp4", clipLabel: "GAMING MONITOR SHOWCASE" };
  }
  if (text.includes("television") || text.includes("tv") || text.includes("qled")) {
    return { videoUrl: "/assets/videos/showcase/gaming-tv-oled.mp4", clipLabel: "4K GAMING TV SHOWCASE" };
  }
  if (text.includes("ps5") || text.includes("playstation-5")) {
    return { videoUrl: "/assets/videos/showcase/ps5-pro.mp4", clipLabel: "PLAYSTATION 5 HARDWARE" };
  }
  if (text.includes("xbox")) {
    return { videoUrl: "/assets/videos/showcase/xbox-series-x.mp4", clipLabel: "XBOX SERIES HARDWARE" };
  }
  if (text.includes("switch")) {
    return { videoUrl: "/assets/videos/showcase/nintendo-switch-2.mp4", clipLabel: "NINTENDO SWITCH 2" };
  }
  if (text.includes("steam-deck") || text.includes("steam deck")) {
    return { videoUrl: "/assets/videos/showcase/steam-deck-oled.mp4", clipLabel: "STEAM DECK OLED" };
  }
  if (text.includes("laptop") || text.includes("zephyrus") || text.includes("razer") || text.includes("alienware") || text.includes("legion")) {
    return { videoUrl: "/assets/videos/showcase/gaming-laptop.mp4", clipLabel: "GAMING LAPTOP SHOWCASE" };
  }
  if (text.includes("ssd") || text.includes("nvme") || text.includes("expansion-card")) {
    return { videoUrl: "/assets/videos/showcase/nvme-ssd.mp4", clipLabel: "NVME SSD STORAGE" };
  }
  if (text.includes("nas") || text.includes("synology") || text.includes("ugreen") || text.includes("ironwolf")) {
    return { videoUrl: "/assets/videos/showcase/nas-storage.mp4", clipLabel: "GAMING NAS STORAGE" };
  }
  if (text.includes("headset") || text.includes("keyboard") || text.includes("mouse") || text.includes("controller") || text.includes("chair")) {
    return { videoUrl: "/assets/videos/showcase/peripherals.mp4", clipLabel: "PRO GAMING PERIPHERALS" };
  }
  if (text.includes("rtx") || text.includes("gpu") || text.includes("graphics") || text.includes("gaming-pc") || text.includes("tower") || text.includes("liquid")) {
    return { videoUrl: "/assets/videos/showcase/rtx-5090-pc.mp4", clipLabel: "RTX 5090 / GAMING PC" };
  }

  // Digital Categories
  if (text.includes("gta") || text.includes("fivem")) {
    return { videoUrl: "/assets/videos/gta-vi-clip.mp4", clipLabel: "GTA ONLINE / FIVEM" };
  }
  if (text.includes("roblox")) {
    return { videoUrl: "/assets/videos/showcase/roblox-world.mp4", clipLabel: "ROBLOX UNIVERSE" };
  }
  if (text.includes("fortnite")) {
    return { videoUrl: "/assets/videos/showcase/fortnite-vbucks.mp4", clipLabel: "FORTNITE SHOWCASE" };
  }
  if (text.includes("cs2") || text.includes("knife") || text.includes("weapon")) {
    return { videoUrl: "/assets/videos/showcase/cs2-skins.mp4", clipLabel: "CS2 ARSENAL SHOWCASE" };
  }
  if (text.includes("flight") || text.includes("aircraft") || text.includes("msfs") || text.includes("train")) {
    return { videoUrl: "/assets/videos/showcase/msfs-2024.mp4", clipLabel: "FLIGHT & SIMULATOR" };
  }
  if (text.includes("forza") || text.includes("racing") || text.includes("assetto")) {
    return { videoUrl: "/assets/videos/forza-horizon-5-clip.mp4", clipLabel: "RACING & SIM SHOWCASE" };
  }
  if (text.includes("unity") || text.includes("polygon") || text.includes("poly-pro") || text.includes("low-poly") || text.includes("city") || text.includes("mocap") || text.includes("procedural") || text.includes("plugin") || text.includes("3d")) {
    return { videoUrl: "/assets/videos/showcase/unity-3d-assets.mp4", clipLabel: "3D ENGINE ASSETS" };
  }
  if (text.includes("elden") || text.includes("season-pass") || text.includes("expansion") || text.includes("mmorpg") || text.includes("warcraft")) {
    return { videoUrl: "/assets/videos/elden-ring-clip.mp4", clipLabel: "AAA EXPANSION SHOWCASE" };
  }
  if (text.includes("playstation") || text.includes("ps-plus")) {
    return { videoUrl: "/assets/videos/showcase/ps5-pro.mp4", clipLabel: "PLAYSTATION NETWORK" };
  }

  return {
    videoUrl:
      product.product_type?.toLowerCase() === "physical"
        ? "/assets/videos/showcase/rtx-5090-pc.mp4"
        : "/assets/videos/cyberpunk-2077-clip.mp4",
    clipLabel:
      product.product_type?.toLowerCase() === "physical"
        ? "HARDWARE SHOWCASE"
        : "DIGITAL VAULT SHOWCASE",
  };
}
