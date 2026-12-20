"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Film,
  ImageIcon,
  Pause,
  Play,
} from "lucide-react";
import { EDITORIAL_PLATES, type EditorialPlate } from "@/data/vault-data";

interface HeroStageProps {
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onInspectPlate: (plate: EditorialPlate) => void;
}

type MediaPhase = "video" | "image";

const IMAGE_HOLD_MS = 3600;
const VIDEO_FALLBACK_MS = 9000;

export function HeroStage({
  activeIndex,
  onActiveIndexChange,
  onInspectPlate,
}: HeroStageProps) {
  const [phase, setPhase] = useState<MediaPhase>("video");
  const [isPaused, setIsPaused] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const activePlate = EDITORIAL_PLATES[activeIndex];
  const { theme } = activePlate;

  const advanceToImage = useCallback(() => {
    setPhase("image");
  }, []);

  const advanceToNextGameVideo = useCallback(() => {
    onActiveIndexChange((activeIndex + 1) % EDITORIAL_PLATES.length);
    setPhase("video");
  }, [activeIndex, onActiveIndexChange]);

  // Play / Pause control on active video element
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || phase !== "video") return;
    if (isPaused) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [isPaused, phase, activeIndex]);

  // Sequence: Full-Screen Video -> Full-Screen Pic -> Next Full-Screen Video -> Pic
  useEffect(() => {
    if (isPaused) return;

    if (phase === "image") {
      const imgTimer = window.setTimeout(() => {
        advanceToNextGameVideo();
      }, IMAGE_HOLD_MS);
      return () => window.clearTimeout(imgTimer);
    }

    const vidFallback = window.setTimeout(() => {
      advanceToImage();
    }, VIDEO_FALLBACK_MS);
    return () => window.clearTimeout(vidFallback);
  }, [phase, activeIndex, isPaused, advanceToImage, advanceToNextGameVideo]);

  const handleSelectGame = (index: number) => {
    onActiveIndexChange(index);
    setPhase("video");
  };

  const titleShadow = theme.isLight
    ? "0 2px 24px rgba(255,255,255,0.8)"
    : "0 4px 28px rgba(0,0,0,0.75)";
  const subtleShadow = theme.isLight
    ? "0 1px 14px rgba(255,255,255,0.85)"
    : "0 2px 16px rgba(0,0,0,0.85)";

  return (
    <section
      id="top"
      className="relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-black"
    >
      {/* FULL-SCREEN, EDGE-TO-EDGE VIDEO & PIC — ZERO OVERLAY, ZERO BORDERS */}
      <AnimatePresence mode="wait">
        {phase === "video" ? (
          <motion.div
            key={`full-video-${activePlate.id}`}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 h-full w-full"
          >
            <video
              ref={videoRef}
              src={activePlate.video}
              poster={activePlate.image}
              autoPlay
              muted
              playsInline
              preload="auto"
              onEnded={advanceToImage}
              onError={advanceToImage}
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        ) : (
          <motion.div
            key={`full-pic-${activePlate.id}`}
            initial={{ opacity: 0.2, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full"
          >
            <Image
              src={activePlate.image}
              alt={activePlate.title}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* BORDERLESS BIG EDITORIAL TEXT DIRECTLY ON TOP OF THE VIDEO & PIC */}
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1680px] flex-col justify-between px-5 pt-24 pb-8 md:px-10 md:pt-28 md:pb-10">
        {/* Top-Right Minimal Phase Indicator (Text-only, zero border) */}
        <div
          className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] transition-colors duration-500"
          style={{ color: theme.textColor, textShadow: subtleShadow }}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={`edition-${activePlate.id}`}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35 }}
              style={{ color: theme.accentColor }}
            >
              {`${activePlate.index} — ${activePlate.edition}`}
            </motion.span>
          </AnimatePresence>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setPhase("video")}
              className="inline-flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-75"
              style={{
                color: phase === "video" ? theme.accentColor : theme.textColor,
              }}
            >
              <Film className="h-3.5 w-3.5" />
              <span>VIDEO</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase("image")}
              className="inline-flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-75"
              style={{
                color: phase === "image" ? theme.accentColor : theme.textColor,
              }}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>STILL PIC</span>
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-75"
              style={{ color: theme.textColor }}
            >
              {isPaused ? (
                <>
                  <Play className="h-3 w-3" /> PLAY
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" /> PAUSE
                </>
              )}
            </button>
          </div>
        </div>

        {/* Bottom Giant Borderless Typography & Game Switcher */}
        <div className="pointer-events-auto flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          {/* Dynamic Big Typography matching the active Video / Pic */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`hero-copy-${activePlate.id}-${phase}`}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-4xl"
            >
              <p
                className="font-mono text-xs font-semibold uppercase tracking-[0.32em] transition-colors duration-500"
                style={{
                  color: theme.accentColor,
                  textShadow: subtleShadow,
                }}
              >
                {phase === "video" ? "NOW PLAYING 4K TRAILER" : "4K ARCHIVE STILL"} ·{" "}
                {activePlate.subtitle}
              </p>

              <h1
                className="mt-2 font-display text-[14vw] leading-[0.86] tracking-tight transition-colors duration-500 sm:text-[10vw] lg:text-[7.2rem] xl:text-[8.6rem]"
                style={{
                  color: theme.textColor,
                  textShadow: titleShadow,
                }}
              >
                {activePlate.title}
              </h1>

              <p
                className="mt-3 max-w-2xl font-serif text-2xl italic leading-snug transition-colors duration-500 sm:text-3xl md:text-4xl"
                style={{
                  color: theme.mutedColor,
                  textShadow: subtleShadow,
                }}
              >
                &ldquo;{activePlate.quote}&rdquo;
              </p>

              {/* Borderless Editorial Action Links */}
              <div className="mt-6 flex flex-wrap items-center gap-8">
                <a
                  href="#catalog"
                  className="group inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.24em] underline decoration-2 underline-offset-8 transition-opacity hover:opacity-80"
                  style={{
                    color: theme.accentColor,
                    textShadow: subtleShadow,
                  }}
                >
                  <span>ENTER VAULT CATALOG</span>
                  <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </a>

                <button
                  type="button"
                  onClick={() => onInspectPlate(activePlate)}
                  className="group inline-flex cursor-pointer items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.24em] transition-opacity hover:opacity-75"
                  style={{
                    color: theme.textColor,
                    textShadow: subtleShadow,
                  }}
                >
                  <span>{`INSPECT DROP (${activePlate.priceFrom})`}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Borderless Minimalist Game Index Numbers */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            {EDITORIAL_PLATES.map((plate, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={plate.id}
                  type="button"
                  onClick={() => handleSelectGame(index)}
                  className="group flex cursor-pointer flex-col items-start text-left transition-all duration-300"
                  style={{
                    color: isActive ? theme.accentColor : theme.textColor,
                    opacity: isActive ? 1 : 0.62,
                    textShadow: subtleShadow,
                  }}
                >
                  <span className="font-mono text-sm font-bold tracking-[0.18em]">
                    {plate.index}
                  </span>
                  <span className="hidden font-mono text-[9px] uppercase tracking-[0.18em] sm:block">
                    {plate.title.split(" ")[0]}
                  </span>
                  <span
                    className={`mt-1 h-[2px] transition-all duration-300 ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                    style={{ backgroundColor: theme.accentColor }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
