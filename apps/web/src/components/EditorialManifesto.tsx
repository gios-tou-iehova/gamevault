
"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Disc, KeyRound, Layers, Sparkles } from "lucide-react";
import { EDITORIAL_PLATES, type EditorialPlate } from "@/data/vault-data";

interface EditorialManifestoProps {
  onInspectPlate: (plate: EditorialPlate) => void;
  onSelectService: (serviceLabel: string) => void;
}

const NON_VISUAL_LEDGER = [
  { code: "NV-01", label: "GLOBAL DIGITAL KEYS", metric: "< 30 SEC DISPATCH" },
  { code: "NV-02", label: "SYNDICATE CREDITS & ROBUX", metric: "ESCROW VERIFIED" },
  { code: "NV-03", label: "PRE-RELEASE ALLOCATIONS", metric: "DAY-ZERO QUEUE" },
  { code: "NV-04", label: "PRO RANK & RAID CONCIERGE", metric: "LIVE 1-ON-1" },
  { code: "NV-05", label: "4K SHADER & LUT PACKS", metric: "STUDIO GRADE" },
];

export function EditorialManifesto({
  onInspectPlate,
  onSelectService,
}: EditorialManifestoProps) {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const activeChapter = EDITORIAL_PLATES[activeChapterIdx];

  return (
    <>
      {/* Visual vs Non-Visual Split Editorial Spread with 4K Backdrops & Animated Division */}
      <section
        id="manifesto"
        className="relative grid overflow-hidden border-b border-[#ea580c] lg:grid-cols-2"
      >
        {/* Animated Center Division Line */}
        <motion.div
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-[2px] -translate-x-1/2 origin-top bg-gradient-to-b from-[#ea580c] via-white to-[#06B6D4] shadow-[0_0_20px_rgba(234,88,12,0.85)] lg:block"
        />

        {/* Left: VISUAL (4K Hardware Backdrop) */}
        <motion.div
          initial={{ opacity: 0, x: -42 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col justify-between overflow-hidden border-b border-[#ea580c] bg-[#0B0B0D] px-6 py-14 text-white md:px-12 md:py-20 lg:border-b-0"
        >
          <Image
            src="/assets/physical/nvidia-5090-hero-bg.jpg"
            alt="4K Hardware Engineering"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="pointer-events-none object-cover object-center opacity-35"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B0B0D]/88 via-[#0B0B0D]/72 to-[#1a0a00]/88" />

          <div className="relative z-10">
            <div className="flex items-center justify-between border-b border-[#ea580c]/30 pb-4 font-mono text-[10px] uppercase tracking-[0.26em]">
              <span>DIVISION 01 // TACTILE OBJECTS</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#ea580c]">
                <Layers className="h-3.5 w-3.5" /> VISUAL
              </span>
            </div>

            <h2 className="mt-8 font-display text-6xl leading-[0.88] tracking-tight sm:text-7xl">
              THE VISUAL
              <span className="block font-serif text-5xl italic font-normal text-[#ea580c] sm:text-6xl">
                &amp; Physical Vault
              </span>
            </h2>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-white/80">
              Precision-milled aluminum keycaps, matte Hall-effect pro controllers,
              consoles, RTX 5090 GPUs, 4K OLED displays, and studio hardware crafted
              to command your physical battlestation.
            </p>
          </div>

          <motion.div
            whileHover={{ scale: 1.015 }}
            transition={{ duration: 0.35 }}
            onClick={() => onSelectService("Studio Pro Hardware Collection")}
            className="relative z-10 mt-10 cursor-pointer border border-[#ea580c] bg-[#1a0a00]/90 p-2"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <Image
                src="/images/vault-gear-color.jpg"
                alt="GameVault studio hardware"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="editorial-plate object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            <div className="flex items-center justify-between px-2 pt-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#ea580c]">
              <span>PLATE 08 // STUDIO PRO HARDWARE</span>
              <span>LIMITED PHYSICAL RUN</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Right: NON-VISUAL (4K Digital World Backdrop) */}
        <motion.div
          initial={{ opacity: 0, x: 42 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col justify-between overflow-hidden bg-[#06080E] px-6 py-14 text-white md:px-12 md:py-20"
        >
          <Image
            src="/assets/games/cyberpunk-2077-4k.jpg"
            alt="4K Digital Universe"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="pointer-events-none object-cover object-center opacity-30"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-bl from-[#041218]/90 via-[#06080E]/82 to-[#06080E]/92" />

          <div className="relative z-10">
            <div className="flex items-center justify-between border-b border-[#06B6D4]/30 pb-4 font-mono text-[10px] uppercase tracking-[0.26em] text-white/75">
              <span>DIVISION 02 // INTANGIBLE EDGE</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#06B6D4]">
                <KeyRound className="h-3.5 w-3.5" /> NON-VISUAL
              </span>
            </div>

            <h2 className="mt-8 font-display text-6xl leading-[0.88] tracking-tight sm:text-7xl">
              NON-VISUAL
              <span className="block font-serif text-5xl italic font-normal text-[#06B6D4] sm:text-6xl">
                &amp; Instant Access
              </span>
            </h2>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-white/80">
              Pure digital weightlessness. Verified region-free game keys, day-zero
              pre-order allocations, Robux, V-Bucks &amp; Shark Card drops, private
              rank coaching, and custom 4K shader suites delivered in seconds.
            </p>
          </div>

          {/* Staggered Typographic Ledger */}
          <div className="relative z-10 mt-10 border-t border-[#06B6D4]/25">
            {NON_VISUAL_LEDGER.map((row, idx) => (
              <motion.button
                type="button"
                key={row.code}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                onClick={() => onSelectService(row.label)}
                className="group flex w-full cursor-pointer items-center justify-between border-b border-[#06B6D4]/20 py-4 text-left transition-colors hover:bg-[#06B6D4] hover:px-3 hover:text-[#04161A]"
              >
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[11px] opacity-55">
                    {row.code}
                  </span>
                  <span className="font-display text-xl tracking-wide sm:text-2xl">
                    {row.label}
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-75">
                  {row.metric}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Scroll-Driven Lookbook Section */}
      <section
        id="lookbook"
        className="relative border-b border-[#ea580c] bg-[#fff7ed] text-[#1a0a00]"
      >
        <div className="mx-auto max-w-[1600px] px-4 py-16 md:px-10 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12 flex flex-col justify-between gap-6 border-b border-[#ea580c] pb-8 md:flex-row md:items-end"
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#ea580c]">
                02 // EDITORIAL FEATURE SPREAD
              </p>
              <h2 className="mt-2 font-display text-6xl leading-[0.88] tracking-tight sm:text-8xl">
                THE ARCHIVE LOOKBOOK
              </h2>
            </div>
            <p className="max-w-md font-serif text-2xl italic text-[#1a0a00]/80">
              Scroll through each dossier as the 4K plate dissolves smoothly into
              the next universe.
            </p>
          </motion.div>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Sticky Left Stage */}
            <div className="lg:sticky lg:top-28 lg:col-span-7">
              <div className="relative overflow-hidden border border-[#ea580c] bg-[#0f0f0f] text-white shadow-[0_24px_60px_rgba(26,10,0,0.16)]">
                <div className="flex items-center justify-between border-b border-[#ea580c]/20 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em]">
                  <span className="inline-flex items-center gap-2 text-[#ea580c]">
                    <Disc
                      className="h-3.5 w-3.5 animate-spin"
                      style={{ animationDuration: "8s" }}
                    />
                    {`PLATE ${activeChapter.index} // ${activeChapter.title}`}
                  </span>
                  <span className="text-white/60">{activeChapter.edition}</span>
                </div>

                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeChapter.id}
                      initial={{ opacity: 0, scale: 1.07 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={activeChapter.image}
                        alt={activeChapter.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="editorial-plate object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f]/85 via-transparent to-transparent" />
                    </motion.div>
                  </AnimatePresence>

                  {/* Floating plate number */}
                  <div className="pointer-events-none absolute top-4 right-5 font-display text-7xl leading-none text-white/35 sm:text-8xl">
                    {activeChapter.index}
                  </div>

                  {/* Bottom caption */}
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                    <p className="font-serif text-2xl italic text-white sm:text-3xl">
                      &ldquo;{activeChapter.quote}&rdquo;
                    </p>
                    <div className="mt-4 grid gap-3 border-t border-[#ea580c]/25 pt-4 sm:grid-cols-2">
                      <div>
                        <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#ea580c]">
                          VISUAL DROP
                        </span>
                        <p className="mt-0.5 text-xs text-white">
                          {activeChapter.visualDrop}
                        </p>
                      </div>
                      <div>
                        <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#ea580c]">
                          NON-VISUAL DROP
                        </span>
                        <p className="mt-0.5 text-xs text-white">
                          {activeChapter.nonVisualDrop}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Scrollable Dossiers */}
            <div className="space-y-6 lg:col-span-5">
              {EDITORIAL_PLATES.map((plate, idx) => {
                const isActive = idx === activeChapterIdx;
                return (
                  <motion.article
                    key={plate.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    onViewportEnter={() => setActiveChapterIdx(idx)}
                    viewport={{ once: false, amount: 0.45 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => setActiveChapterIdx(idx)}
                    className={`cursor-pointer border p-6 transition-all duration-300 sm:p-8 ${
                      isActive
                        ? "border-[#ea580c] bg-[#ea580c] text-white shadow-[0_12px_32px_rgba(234,88,12,0.25)]"
                        : "border-[#ea580c]/25 bg-[#fff7ed] text-[#1a0a00] hover:border-[#ea580c]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em]">
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="h-3 w-3" />
                        CHAPTER {plate.index}
                      </span>
                      <span className="opacity-75">FROM {plate.priceFrom}</span>
                    </div>

                    <h3 className="mt-4 font-display text-4xl leading-none tracking-tight sm:text-5xl">
                      {plate.title}
                    </h3>
                    <p
                      className={`mt-2 font-serif text-xl italic ${
                        isActive ? "text-white/90" : "text-[#1a0a00]/70"
                      }`}
                    >
                      {plate.subtitle}
                    </p>

                    <div
                      className={`mt-5 space-y-2 border-t pt-4 font-mono text-[11px] ${
                        isActive
                          ? "border-white/25 text-white/90"
                          : "border-[#ea580c]/15 text-[#1a0a00]/75"
                      }`}
                    >
                      <p>
                        <strong className="uppercase tracking-wider">
                          VISUAL:
                        </strong>{" "}
                        {plate.visualDrop}
                      </p>
                      <p>
                        <strong className="uppercase tracking-wider">
                          NON-VISUAL:
                        </strong>{" "}
                        {plate.nonVisualDrop}
                      </p>
                    </div>

                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectPlate(plate);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                          isActive
                            ? "border-white bg-white text-[#ea580c] hover:bg-transparent hover:text-white"
                            : "border-[#ea580c] bg-transparent text-[#ea580c] hover:bg-[#ea580c] hover:text-white"
                        }`}
                      >
                        <span>OPEN DOSSIER</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
