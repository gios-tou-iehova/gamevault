"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Film,
  Pause,
  Play,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  ALL_REEL_FRAMES,
  REEL_FRAMES_BOTTOM,
  REEL_FRAMES_ROBLOX,
  REEL_FRAMES_TOP,
  buildPlateFromReelFrame,
  type EditorialPlate,
  type ReelFrame,
  type ReelGroup,
} from "@/data/vault-data";

interface SlidingGameReelsProps {
  onInspectPlate: (plate: EditorialPlate) => void;
}

type FilterTab = "ALL" | ReelGroup;

const FILTER_TABS: { id: FilterTab; label: string; count: number }[] = [
  { id: "ALL", label: "ALL REELS", count: ALL_REEL_FRAMES.length },
  { id: "AAA", label: "AAA FLAGSHIPS", count: REEL_FRAMES_TOP.length },
  { id: "ARCHIVE", label: "ARCHIVE & SERIES", count: REEL_FRAMES_BOTTOM.length },
  { id: "ROBLOX", label: "ROBLOX & VAULT", count: REEL_FRAMES_ROBLOX.length },
];

const TICKER_ITEMS = [
  "GTA VI",
  "GTA V & ONLINE",
  "RED DEAD REDEMPTION I & II",
  "ROBLOX // BLOX FRUITS // BROOKHAVEN // DOORS",
  "CALL OF DUTY BO7 / BO6 / MWIII",
  "CYBERPUNK 2077",
  "FORZA HORIZON 5",
  "MINECRAFT & FORTNITE",
  "RESIDENT EVIL REQUIEM",
  "GOD OF WAR RAGNARÖK",
  "SPIDER-MAN 2",
  "ELDEN RING",
  "ASSASSIN'S CREED SHADOWS",
  "EA SPORTS FC 26",
  "THE LAST OF US I & II",
  "GHOST OF TSUSHIMA & YŌTEI",
];

function ReelCard({
  item,
  onSelect,
  compact = false,
}: {
  item: ReelFrame;
  onSelect: (frame: ReelFrame) => void;
  compact?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(item)}
      whileHover={{ y: -6, scale: 1.015 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`group relative shrink-0 cursor-pointer overflow-hidden border border-[#ea580c]/30 bg-[#140a04] text-left transition-colors duration-300 hover:border-[#ea580c] hover:shadow-[0_14px_34px_rgba(234,88,12,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ea580c] ${
        compact ? "w-full" : "w-[290px] sm:w-[340px]"
      }`}
    >
      {/* Contact sheet header */}
      <div className="flex items-center justify-between border-b border-[#ea580c]/20 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75 transition-colors duration-200 group-hover:bg-[#ea580c] group-hover:text-white">
        <span>{item.frame}</span>
        <span className="flex items-center gap-1.5">
          {item.video && <Film className="h-3 w-3 opacity-80" />}
          <span>{item.tag}</span>
        </span>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
        <Image
          src={item.image}
          alt={item.title}
          fill
          sizes="(max-width: 640px) 290px, 340px"
          className="editorial-plate object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090502]/90 via-[#090502]/25 to-transparent" />

        {/* Hover inspect pill */}
        <div className="pointer-events-none absolute top-2.5 right-2.5 translate-y-1 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1 border border-[#ea580c] bg-[#0f0f0f]/90 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-[#ffedd5]">
            <Sparkles className="h-2.5 w-2.5 text-[#ea580c]" />
            TAP TO INSPECT
          </span>
        </div>

        <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#fdba74]">
              {item.platform} · FROM {item.priceFrom}
            </span>
            <span className="mt-0.5 block truncate font-display text-2xl leading-none tracking-wide text-white drop-shadow-md">
              {item.title}
            </span>
          </div>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#ea580c]/70 bg-[#0f0f0f]/85 text-[#ea580c] transition-colors group-hover:bg-[#ea580c] group-hover:text-white">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </motion.button>
  );
}

function ReelRow({
  frames,
  direction,
  isPaused,
  onSelect,
}: {
  frames: ReelFrame[];
  direction: "left" | "right";
  isPaused: boolean;
  onSelect: (frame: ReelFrame) => void;
}) {
  const doubled = [...frames, ...frames];

  return (
    <div className="marquee-pause overflow-hidden py-3">
      <div
        style={{ animationPlayState: isPaused ? "paused" : "running" }}
        className={`flex w-max gap-5 ${
          direction === "left" ? "animate-marquee-left" : "animate-marquee-right"
        }`}
      >
        {doubled.map((item, idx) => (
          <ReelCard
            key={`${item.frame}-${idx}`}
            item={item}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

export function SlidingGameReels({ onInspectPlate }: SlidingGameReelsProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isPaused, setIsPaused] = useState(false);

  const handleSelect = (item: ReelFrame) => {
    onInspectPlate(buildPlateFromReelFrame(item));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFilteredView = activeTab !== "ALL" || normalizedQuery.length > 0;

  const filteredFrames = useMemo(() => {
    return ALL_REEL_FRAMES.filter((item) => {
      const matchesGroup = activeTab === "ALL" || item.group === activeTab;
      if (!matchesGroup) return false;
      if (!normalizedQuery) return true;
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.tag.toLowerCase().includes(normalizedQuery) ||
        item.subtitle.toLowerCase().includes(normalizedQuery) ||
        item.platform.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeTab, normalizedQuery]);

  return (
    <section
      id="reel"
      className="relative overflow-hidden border-b border-[#ea580c] bg-[#0f0f0f] text-white"
    >
      {/* Top Fast Ticker */}
      <div className="marquee-pause border-b border-[#ea580c]/30 bg-[#ea580c] py-3 text-white">
        <div
          style={{ animationPlayState: isPaused ? "paused" : "running" }}
          className="animate-marquee-fast flex w-max items-center gap-8 whitespace-nowrap"
        >
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((label, idx) => (
            <span
              key={`${label}-${idx}`}
              className="flex items-center gap-8 font-mono text-xs font-semibold uppercase tracking-[0.26em]"
            >
              <span>{label}</span>
              <span className="font-serif text-base italic">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Scroll-Triggered Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-[1600px] px-4 pt-14 pb-6 md:px-10"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#ea580c]">
              01 // CONTINUOUS 4K ARCHIVE REEL
            </p>
            <h2 className="mt-2 font-display text-5xl leading-[0.9] tracking-tight sm:text-7xl">
              WORLDS IN MOTION
            </h2>
          </div>
          <p className="max-w-md font-serif text-xl italic text-white/80 md:text-right">
            Tap any universe card to open its animated drop dossier, inspect its
            verified art, and jump straight into the marketplace.
          </p>
        </div>

        {/* Interactive Control Bar: Filter Tabs + Search + Motion Toggle + Direct Links */}
        <div className="mt-8 flex flex-col gap-4 border-y border-[#ea580c]/25 py-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Universe Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer border px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] transition-all ${
                    active
                      ? "border-[#ea580c] bg-[#ea580c] text-white shadow-[0_0_18px_rgba(234,88,12,0.35)]"
                      : "border-[#ea580c]/30 bg-[#1a0e07] text-white/75 hover:border-[#ea580c] hover:text-white"
                  }`}
                >
                  {tab.label}{" "}
                  <span className="ml-1 opacity-75">[{tab.count}]</span>
                </button>
              );
            })}
          </div>

          {/* Right Controls: Search + Play/Pause + Quick Links */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#ea580c]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search GTA, Roblox, Minecraft..."
                aria-label="Search game reels"
                className="w-full border border-[#ea580c]/35 bg-[#160c05] py-2 pr-8 pl-9 font-mono text-[11px] text-white placeholder:text-white/40 focus:border-[#ea580c] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-white/60 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {!isFilteredView && (
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#ea580c]/40 bg-[#1a0e07] px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#ea580c] hover:bg-[#ea580c]"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    <span>RESUME REEL</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3 fill-current" />
                    <span>PAUSE REEL</span>
                  </>
                )}
              </button>
            )}

            <Link
              href="/marketplace/digital"
              className="inline-flex items-center gap-1.5 border border-[#ea580c] bg-[#ea580c]/15 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#fdba74] transition-colors hover:bg-[#ea580c] hover:text-white"
            >
              <span>DIGITAL VAULT</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>

            <Link
              href="/marketplace/physical"
              className="inline-flex items-center gap-1.5 border border-white/25 bg-white/5 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/85 transition-colors hover:border-white hover:bg-white hover:text-[#1a0a00]"
            >
              <span>PHYSICAL GEAR</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Content Area: Continuous Triple Marquee OR Interactive Filtered Grid */}
      <div className="pb-14">
        <AnimatePresence mode="wait">
          {!isFilteredView ? (
            <motion.div
              key="marquee-mode"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <ReelRow
                frames={REEL_FRAMES_TOP}
                direction="left"
                isPaused={isPaused}
                onSelect={handleSelect}
              />
              <ReelRow
                frames={REEL_FRAMES_BOTTOM}
                direction="right"
                isPaused={isPaused}
                onSelect={handleSelect}
              />
              <ReelRow
                frames={REEL_FRAMES_ROBLOX}
                direction="left"
                isPaused={isPaused}
                onSelect={handleSelect}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`grid-mode-${activeTab}-${normalizedQuery}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-[1600px] px-4 pt-4 md:px-10"
            >
              {filteredFrames.length === 0 ? (
                <div className="flex flex-col items-center justify-center border border-[#ea580c]/30 bg-[#140a04] px-6 py-16 text-center">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#ea580c]">
                    NO MATCHING UNIVERSE IN ARCHIVE
                  </p>
                  <p className="mt-2 font-serif text-lg italic text-white/75">
                    Try searching for GTA, Roblox, Minecraft, Fortnite, Elden
                    Ring, or Forza.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("ALL");
                      setSearchQuery("");
                    }}
                    className="mt-5 cursor-pointer border border-[#ea580c] bg-[#ea580c] px-5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white hover:bg-transparent hover:text-[#ea580c]"
                  >
                    RESET FILTERS
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredFrames.map((item) => (
                    <ReelCard
                      key={item.frame}
                      item={item}
                      onSelect={handleSelect}
                      compact
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
