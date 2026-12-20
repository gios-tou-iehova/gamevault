"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpDown,
  Cpu,
  DollarSign,
  Gamepad2,
  KeyRound,
  Layers,
  PackageOpen,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  DIGITAL_CATEGORIES,
  PHYSICAL_CATEGORIES,
  PLATFORM_FILTERS,
  PRICE_RANGES,
  SORT_OPTIONS,
  type ApiProduct,
  type MarketplaceCategoryDef,
  type MarketplaceType,
  type SortOption,
} from "@/data/marketplace-config";
import { getApiUrl, getStoredToken } from "@/lib/auth";

interface MarketplaceSectionProps {
  type: MarketplaceType;
  initialCategory?: string;
  sectionId?: string;
  showDedicatedPageLink?: boolean;
}

export function MarketplaceSection({
  type,
  initialCategory = "",
  sectionId,
  showDedicatedPageLink = true,
}: MarketplaceSectionProps) {
  const router = useRouter();
  const isDigital = type === "digital";

  const fallbackCategories = isDigital
    ? DIGITAL_CATEGORIES
    : PHYSICAL_CATEGORIES;

  const [categories, setCategories] =
    useState<MarketplaceCategoryDef[]>(fallbackCategories);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [selectedPriceRange, setSelectedPriceRange] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [apiOffline, setApiOffline] = useState(false);

  const queryKey = `${type}|${selectedCategory}|${selectedPlatform}|${selectedPriceRange}|${debouncedSearch}|${sort}`;
  const loading = loadedKey !== queryKey;

  // Debounce search query
  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 260);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  // Fetch API categories
  useEffect(() => {
    let active = true;
    fetch(`${getApiUrl()}/categories?marketplace_type=${type}`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.data || !Array.isArray(payload.data)) return;
        if (payload.data.length > 0) {
          setCategories(payload.data as MarketplaceCategoryDef[]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [type]);

  // Fetch products for this marketplace section with search, category, platform, price & sort
  useEffect(() => {
    let active = true;

    const params = new URLSearchParams();
    params.set("product_type", type);
    params.set("sort", sort);
    params.set("per_page", "200");
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedPlatform) params.set("platform", selectedPlatform);
    if (debouncedSearch) params.set("search", debouncedSearch);

    const priceDef = PRICE_RANGES.find((p) => p.value === selectedPriceRange);
    if (priceDef?.min) params.set("min_price", priceDef.min);
    if (priceDef?.max) params.set("max_price", priceDef.max);

    fetch(`${getApiUrl()}/products?${params.toString()}`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((payload) => {
        if (!active) return;
        const list = payload?.data?.data ?? payload?.data ?? [];
        setProducts(Array.isArray(list) ? (list as ApiProduct[]) : []);
        setApiOffline(false);
        setLoadedKey(queryKey);
      })
      .catch(() => {
        if (!active) return;
        setProducts([]);
        setApiOffline(true);
        setLoadedKey(queryKey);
      });

    return () => {
      active = false;
    };
  }, [
    type,
    selectedCategory,
    selectedPlatform,
    selectedPriceRange,
    debouncedSearch,
    sort,
    queryKey,
  ]);

  const activeCategoryObj = useMemo(
    () =>
      categories.find(
        (c) =>
          c.slug === selectedCategory ||
          c.name.toLowerCase() === selectedCategory.toLowerCase()
      ) ?? null,
    [categories, selectedCategory]
  );

  const hasActiveFilters = Boolean(
    selectedCategory || selectedPlatform || selectedPriceRange || debouncedSearch
  );

  const resetAllFilters = () => {
    setSelectedCategory("");
    setSelectedPlatform("");
    setSelectedPriceRange("");
    setSearchInput("");
    setDebouncedSearch("");
    setSort("newest");
  };

  const handleProductClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    product: ApiProduct
  ) => {
    const token = getStoredToken();
    if (!token) {
      e.preventDefault();
      router.push(
        `/register?next=${encodeURIComponent(`/products/${product.slug}`)}&intent=${encodeURIComponent(product.name)}`
      );
    }
  };

  const sectionTheme = isDigital
    ? {
        wrapper:
          "relative overflow-hidden bg-gradient-to-br from-[#0c1322] via-[#121826] to-[#0e1628] text-white border-b border-[#ea580c]",
        badge: "DIGITAL MARKETPLACE // INSTANT DELIVERY",
        title: "DIGITAL MARKETPLACE",
        subtitle:
          "Instant keys, DLCs, memberships, virtual currencies, digital codes, and online gaming services.",
        accentText: "text-[#06B6D4]",
        accentBg: "bg-[#06B6D4] text-[#04161A] border-[#06B6D4]",
        pillIdle:
          "border-white/20 bg-white/[0.06] backdrop-blur-md text-white/85 hover:border-[#06B6D4] hover:text-white",
        pillActive: "border-[#06B6D4] bg-[#06B6D4] text-[#04161A]",
        input:
          "border-white/20 bg-white/[0.07] backdrop-blur-md text-white placeholder:text-white/45 focus:border-[#06B6D4]",
        card: "border-white/20 bg-white/[0.06] backdrop-blur-md text-white shadow-[0_8px_32px_rgba(0,0,0,0.28)] hover:border-[#06B6D4] hover:bg-white/[0.10]",
        emptyBox: "border-white/20 bg-white/[0.04] backdrop-blur-md text-white",
        muted: "text-white/70",
        divider: "border-white/15",
      }
    : {
        wrapper:
          "relative overflow-hidden bg-[#fff7ed] text-[#1a0a00] border-b border-[#ea580c]",
        badge: "PHYSICAL MARKETPLACE // HARDWARE & GEAR",
        title: "PHYSICAL MARKETPLACE",
        subtitle:
          "Gaming PCs, laptops, PS5 & PS5 Pro, Xbox Series X/S, Switch 2, Steam Deck OLED, 4K OLED monitors, GPUs, SSDs, NAS & pro peripherals.",
        accentText: "text-[#ea580c]",
        accentBg: "bg-[#ea580c] text-white border-[#ea580c]",
        pillIdle:
          "border-[#1a0a00]/20 bg-white/85 backdrop-blur-md text-[#1a0a00]/80 hover:border-[#ea580c] hover:text-[#ea580c]",
        pillActive: "border-[#ea580c] bg-[#ea580c] text-white",
        input:
          "border-[#1a0a00]/25 bg-white/90 backdrop-blur-md text-[#1a0a00] placeholder:text-[#1a0a00]/40 focus:border-[#ea580c]",
        card: "border-[#1a0a00]/15 bg-white/85 backdrop-blur-md text-[#1a0a00] shadow-sm hover:border-[#ea580c]",
        emptyBox: "border-[#ea580c]/35 bg-white/85 backdrop-blur-md text-[#1a0a00]",
        muted: "text-[#1a0a00]/70",
        divider: "border-[#ea580c]/25",
      };

  return (
    <section id={sectionId} className={`w-full ${sectionTheme.wrapper}`}>
      {/* Ambient Glowing Blobs & Floating Gaming Shapes Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Soft Blurred Gradient Blobs */}
        <div
          className={`absolute -top-24 -left-24 h-96 w-96 rounded-full blur-[110px] ${
            isDigital ? "bg-[#06B6D4]/22" : "bg-[#ea580c]/15"
          }`}
        />
        <div
          className={`absolute top-1/3 -right-28 h-[460px] w-[460px] rounded-full blur-[130px] ${
            isDigital ? "bg-violet-500/20" : "bg-amber-400/20"
          }`}
        />
        <div
          className={`absolute -bottom-24 left-1/3 h-96 w-96 rounded-full blur-[120px] ${
            isDigital ? "bg-[#ea580c]/15" : "bg-orange-300/25"
          }`}
        />

        {/* Floating Gaming Controller Shapes (Triangle, Circle, Cross, Square & D-Pad) */}
        <svg
          className={`absolute top-14 right-12 h-24 w-24 animate-pulse ${
            isDigital ? "text-[#06B6D4]/15" : "text-[#ea580c]/12"
          }`}
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
        >
          <polygon points="50,12 88,82 12,82" />
        </svg>

        <svg
          className={`absolute top-1/2 left-8 h-28 w-28 ${
            isDigital ? "text-violet-400/15" : "text-amber-600/10"
          }`}
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
        >
          <circle cx="50" cy="50" r="36" />
        </svg>

        <svg
          className={`absolute right-1/4 bottom-16 h-20 w-20 rotate-12 ${
            isDigital ? "text-[#ea580c]/18" : "text-[#ea580c]/12"
          }`}
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
        >
          <line x1="20" y1="20" x2="80" y2="80" />
          <line x1="80" y1="20" x2="20" y2="80" />
        </svg>

        <svg
          className={`absolute top-1/4 left-1/2 h-20 w-20 -rotate-12 ${
            isDigital ? "text-cyan-300/12" : "text-amber-500/12"
          }`}
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
        >
          <rect x="20" y="20" width="60" height="60" rx="8" />
        </svg>
      </div>

      {/* CINEMATIC 4K VIDEO BANNER HEADER FOR PHYSICAL MARKETPLACE */}
      {!isDigital ? (
        <div className="relative overflow-hidden border-b-2 border-[#ea580c] bg-[#09090d] text-white">
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            src="/assets/videos/physical-marketplace-4k-bg.mp4"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          {/* Light cinematic gradient so 4K footage shines clearly while text stays razor-sharp */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/75" />

          {/* Animated glowing orange laser bar at top */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 h-[3px] w-full origin-left bg-gradient-to-r from-[#ea580c] via-amber-400 to-[#06B6D4]"
          />

          <div className="relative z-10 mx-auto max-w-[1600px] px-4 py-14 md:px-10 md:py-20">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col justify-between gap-6 border-b border-white/20 pb-8 lg:flex-row lg:items-end"
            >
              <div>
                <p className="inline-flex items-center gap-2 border border-[#ea580c]/70 bg-black/50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#fb923c] backdrop-blur-md">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>{sectionTheme.badge}</span>
                </p>

                <h2 className="mt-4 font-display text-5xl leading-[0.86] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] sm:text-7xl lg:text-8xl">
                  {sectionTheme.title}
                </h2>

                <p className="mt-4 max-w-2xl text-sm font-semibold text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-base">
                  {sectionTheme.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {showDedicatedPageLink && (
                  <Link
                    href="/marketplace/physical"
                    className="group inline-flex items-center gap-2.5 border-2 border-[#ea580c] bg-[#ea580c] px-6 py-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-[0_10px_30px_rgba(234,88,12,0.45)] transition-all hover:-translate-y-0.5 hover:bg-white hover:border-white hover:text-[#1a0a00]"
                  >
                    <span>OPEN PHYSICAL MARKETPLACE</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
              </div>
            </motion.div>

            {/* Frosted Glass Search, Platform, Price Range & Sort Controls */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="mt-8 grid gap-3 md:grid-cols-12"
            >
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-white/75" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search PS5, RTX 5090, OLED, Legion, Switch 2, SSD, NAS..."
                  aria-label="Search Physical Marketplace"
                  className="w-full border border-white/30 bg-black/50 py-3.5 pr-10 pl-11 font-sans text-sm font-semibold text-white placeholder:text-white/60 backdrop-blur-md outline-none transition-colors focus:border-[#ea580c] focus:bg-black/70"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-1 text-white/75 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="relative md:col-span-2">
                <Gamepad2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/75" />
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  aria-label="Filter Physical Marketplace by platform"
                  className="w-full cursor-pointer border border-white/30 bg-black/50 py-3.5 pr-3 pl-10 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-md outline-none transition-colors focus:border-[#ea580c]"
                >
                  {PLATFORM_FILTERS.map((opt) => (
                    <option
                      key={opt.value || "all"}
                      value={opt.value}
                      className="bg-[#0B0B0D] text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative md:col-span-2">
                <DollarSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/75" />
                <select
                  value={selectedPriceRange}
                  onChange={(e) => setSelectedPriceRange(e.target.value)}
                  aria-label="Filter Physical Marketplace by price"
                  className="w-full cursor-pointer border border-white/30 bg-black/50 py-3.5 pr-3 pl-10 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-md outline-none transition-colors focus:border-[#ea580c]"
                >
                  {PRICE_RANGES.map((opt) => (
                    <option
                      key={opt.value || "all"}
                      value={opt.value}
                      className="bg-[#0B0B0D] text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative md:col-span-3">
                <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/75" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  aria-label="Sort Physical Marketplace"
                  className="w-full cursor-pointer border border-white/30 bg-black/50 py-3.5 pr-3 pl-10 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-md outline-none transition-colors focus:border-[#ea580c]"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-[#0B0B0D] text-white"
                    >
                      SORT: {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </motion.div>

            {/* Animated Frosted Category Pills */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-5 flex flex-wrap gap-2"
            >
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`cursor-pointer border px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-md transition-all hover:-translate-y-0.5 ${
                  selectedCategory === ""
                    ? "border-[#ea580c] bg-[#ea580c] text-white shadow-[0_4px_18px_rgba(234,88,12,0.5)]"
                    : "border-white/25 bg-black/45 text-white/90 hover:border-[#ea580c] hover:bg-black/70 hover:text-white"
                }`}
              >
                {`ALL PHYSICAL (${categories.length})`}
              </button>

              {categories.map((cat) => {
                const isSelected =
                  selectedCategory === cat.slug ||
                  selectedCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(isSelected ? "" : cat.slug)
                    }
                    className={`cursor-pointer border px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur-md transition-all hover:-translate-y-0.5 ${
                      isSelected
                        ? "border-[#ea580c] bg-[#ea580c] text-white shadow-[0_4px_18px_rgba(234,88,12,0.5)]"
                        : "border-white/25 bg-black/45 text-white/90 hover:border-[#ea580c] hover:bg-black/70 hover:text-white"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </motion.div>
          </div>
        </div>
      ) : null}

      <div
        className={`relative z-10 mx-auto max-w-[1600px] px-4 md:px-10 ${
          isDigital ? "py-14 md:py-20" : "pt-8 pb-14 md:pt-10 md:pb-20"
        }`}
      >
        {/* Digital Section Header & Controls (unchanged) */}
        {isDigital && (
          <>
            <div
              className={`flex flex-col justify-between gap-6 border-b pb-8 lg:flex-row lg:items-end ${sectionTheme.divider}`}
            >
              <div>
                <p
                  className={`inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] ${sectionTheme.accentText}`}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>{sectionTheme.badge}</span>
                </p>

                <h2 className="mt-2 font-display text-5xl leading-[0.88] tracking-tight sm:text-7xl">
                  {sectionTheme.title}
                </h2>

                <p className={`mt-3 max-w-2xl text-sm sm:text-base ${sectionTheme.muted}`}>
                  {sectionTheme.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {showDedicatedPageLink && (
                  <Link
                    href="/marketplace/digital"
                    className={`inline-flex items-center gap-2 border px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] transition-opacity hover:opacity-85 ${sectionTheme.accentBg}`}
                  >
                    <span>OPEN DIGITAL MARKETPLACE</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Search, Platform, Price Range & Sort Controls */}
            <div className="mt-8 grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search
                  className={`pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 ${sectionTheme.muted}`}
                />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search digital games, DLCs, subscriptions, codes..."
                  aria-label={`Search ${sectionTheme.title}`}
                  className={`w-full border py-3.5 pr-10 pl-11 font-sans text-sm outline-none transition-colors ${sectionTheme.input}`}
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className={`absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-1 ${sectionTheme.muted}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="relative md:col-span-2">
                <Gamepad2
                  className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${sectionTheme.muted}`}
                />
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  aria-label={`Filter ${sectionTheme.title} by platform`}
                  className={`w-full cursor-pointer border py-3.5 pr-3 pl-10 font-mono text-[11px] uppercase tracking-[0.12em] outline-none transition-colors ${sectionTheme.input}`}
                >
                  {PLATFORM_FILTERS.map((opt) => (
                    <option
                      key={opt.value || "all"}
                      value={opt.value}
                      className="bg-[#0B0B0D] text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative md:col-span-2">
                <DollarSign
                  className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${sectionTheme.muted}`}
                />
                <select
                  value={selectedPriceRange}
                  onChange={(e) => setSelectedPriceRange(e.target.value)}
                  aria-label={`Filter ${sectionTheme.title} by price`}
                  className={`w-full cursor-pointer border py-3.5 pr-3 pl-10 font-mono text-[11px] uppercase tracking-[0.12em] outline-none transition-colors ${sectionTheme.input}`}
                >
                  {PRICE_RANGES.map((opt) => (
                    <option
                      key={opt.value || "all"}
                      value={opt.value}
                      className="bg-[#0B0B0D] text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative md:col-span-3">
                <ArrowUpDown
                  className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${sectionTheme.muted}`}
                />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  aria-label={`Sort ${sectionTheme.title}`}
                  className={`w-full cursor-pointer border py-3.5 pr-3 pl-10 font-mono text-[11px] uppercase tracking-[0.12em] outline-none transition-colors ${sectionTheme.input}`}
                >
                  {SORT_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-[#0B0B0D] text-white"
                    >
                      SORT: {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dedicated Category Filter Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`cursor-pointer border px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                  selectedCategory === ""
                    ? sectionTheme.pillActive
                    : sectionTheme.pillIdle
                }`}
              >
                {`ALL DIGITAL (${categories.length})`}
              </button>

              {categories.map((cat) => {
                const isSelected =
                  selectedCategory === cat.slug ||
                  selectedCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(isSelected ? "" : cat.slug)
                    }
                    className={`cursor-pointer border px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                      isSelected
                        ? sectionTheme.pillActive
                        : sectionTheme.pillIdle
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Listing Status Bar */}
        <div
          className={`mt-6 flex flex-wrap items-center justify-between gap-2 border-y py-3 font-mono text-[10px] uppercase tracking-[0.2em] ${sectionTheme.divider} ${sectionTheme.muted}`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {activeCategoryObj
                ? `CATEGORY: ${activeCategoryObj.name}`
                : `SHOWING ALL ${isDigital ? "DIGITAL" : "PHYSICAL"} CATEGORIES`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className={`cursor-pointer underline underline-offset-4 ${sectionTheme.accentText}`}
              >
                CLEAR FILTERS
              </button>
            )}
          </div>
          <span>
            {loading
              ? "SYNCING CATALOGUE..."
              : `${products.length} PRODUCT${products.length === 1 ? "" : "S"} LISTED`}
          </span>
        </div>

        {/* Product Listings or Clearly Labelled Empty Catalogue State */}
        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`h-72 animate-pulse border p-5 ${sectionTheme.emptyBox}`}
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                onClick={(e) => handleProductClick(e, product)}
                className={`group flex flex-col justify-between border p-4 transition-all duration-300 hover:-translate-y-1 ${sectionTheme.card}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">
                    <span className="truncate">{product.category}</span>
                    <span className="shrink-0">
                      {product.platform || product.product_type}
                    </span>
                  </div>

                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-current/15 bg-white">
                    {product.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] opacity-55">
                        <PackageOpen className="h-7 w-7" />
                        <span>IMAGE PLACEHOLDER</span>
                      </div>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-2xl leading-tight tracking-tight">
                    {product.name}
                  </h3>

                  <p className={`mt-2 line-clamp-2 text-sm ${sectionTheme.muted}`}>
                    {product.description || "View full product specifications."}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-current/15 pt-3">
                  <span className="font-mono text-lg font-bold">
                    {product.currency} {Number(product.price).toFixed(2)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] ${sectionTheme.accentText}`}
                  >
                    <span>DETAILS</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            <div className={`border p-8 text-center sm:p-12 ${sectionTheme.emptyBox}`}>
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-current/25">
                <PackageOpen className={`h-6 w-6 ${sectionTheme.accentText}`} />
              </div>

              <p
                className={`mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.26em] ${sectionTheme.accentText}`}
              >
                EMPTY CATALOGUE STATE // PLACEHOLDER
              </p>

              <h3 className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">
                {activeCategoryObj
                  ? `NO PRODUCTS IN "${activeCategoryObj.name.toUpperCase()}" MATCH CURRENT FILTERS`
                  : `${sectionTheme.title} CATALOGUE IS READY`}
              </h3>

              <p className={`mx-auto mt-3 max-w-xl text-sm leading-relaxed ${sectionTheme.muted}`}>
                {apiOffline
                  ? "The Laravel API server is currently offline or unreachable, so live inventory cannot be loaded yet. Start the API server to view real database listings."
                  : hasActiveFilters
                    ? "No products matched your current search, platform, or price range filter. Reset filters to view available listings."
                    : "No products have been added to this marketplace section yet."}
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className={`mt-5 cursor-pointer border px-5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] ${sectionTheme.accentBg}`}
                >
                  RESET ALL FILTERS
                </button>
              )}
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
                <span className="inline-flex items-center gap-2">
                  <Layers className={`h-3.5 w-3.5 ${sectionTheme.accentText}`} />
                  <span>
                    {`${isDigital ? "DIGITAL" : "PHYSICAL"} CATEGORY DIRECTORY (${categories.length})`}
                  </span>
                </span>
                <span className={sectionTheme.muted}>
                  SELECT A CATEGORY TO FILTER
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {categories.map((cat, idx) => {
                  const active =
                    selectedCategory === cat.slug ||
                    selectedCategory.toLowerCase() === cat.name.toLowerCase();
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setSelectedCategory(active ? "" : cat.slug)}
                      className={`group flex cursor-pointer flex-col justify-between border p-5 text-left transition-all ${
                        active ? sectionTheme.pillActive : sectionTheme.card
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] opacity-65">
                          <span>{String(idx + 1).padStart(2, "0")}</span>
                          <span className="inline-flex items-center gap-1">
                            <Sparkles className="h-3 w-3" /> CATEGORY
                          </span>
                        </div>
                        <h4 className="mt-3 font-display text-2xl leading-tight tracking-tight">
                          {cat.name}
                        </h4>
                        <p className="mt-2 text-xs leading-relaxed opacity-75">
                          {cat.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-current/15 pt-3 font-mono text-[10px] uppercase tracking-[0.18em]">
                        <span>FILTER LISTINGS</span>
                        <span className="font-semibold">
                          {active ? "FILTERING ✓" : "FILTER →"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
