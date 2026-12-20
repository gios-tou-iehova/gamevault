"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, Cpu, KeyRound } from "lucide-react";

export function DigitalPhysicalDivider() {
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const digitalX = useTransform(scrollYProgress, [0.05, 0.45], [-40, 0]);
  const physicalX = useTransform(scrollYProgress, [0.05, 0.45], [40, 0]);
  const beamScaleY = useTransform(scrollYProgress, [0.1, 0.48], [0.1, 1]);
  const coreRotate = useTransform(scrollYProgress, [0, 1], [0, 180]);

  return (
    <section
      ref={containerRef}
      aria-label="Digital and Physical Marketplace Division"
      className="relative min-h-[460px] overflow-hidden border-y border-[#ea580c] bg-[#060608] text-white md:min-h-[540px]"
    >
      {/* Full-bleed 4K Scorpion vs. Sub-Zero PS5 Clash Video (zero overlay) */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        src="/assets/videos/mk1-scorpion-subzero-clash.mp4"
      />

      <div className="relative z-10 grid min-h-[460px] lg:grid-cols-2 md:min-h-[540px]">
        {/* LEFT: DIGITAL REALM (slides in from left) */}
        <motion.div
          initial={{ opacity: 0, x: -72 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ x: digitalX }}
          className="flex flex-col justify-between p-8 md:p-14"
        >
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F59E0B] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              <KeyRound className="h-3.5 w-3.5" />
              <span>DIVISION 01 // INSTANT DIGITAL</span>
            </p>
            <h3 className="mt-3 font-display text-4xl leading-[0.88] tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] sm:text-6xl">
              DIGITAL REALM
            </h3>
            <p className="mt-3 max-w-sm font-serif text-xl italic text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              Instant 4K game keys, DLCs, memberships, currencies, and digital
              vault codes.
            </p>
          </div>

          <div className="mt-6">
            <Link
              href="/marketplace/digital"
              className="group inline-flex items-center gap-2.5 border border-[#F59E0B] bg-[#060608]/70 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F59E0B] backdrop-blur-xs transition-colors hover:bg-[#F59E0B] hover:text-black"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              <span>EXPLORE DIGITAL</span>
            </Link>
          </div>
        </motion.div>

        {/* RIGHT: PHYSICAL VAULT (slides in from right) */}
        <motion.div
          initial={{ opacity: 0, x: 72 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ x: physicalX }}
          className="flex flex-col justify-between border-t border-white/15 p-8 text-right md:p-14 lg:border-t-0"
        >
          <div className="flex flex-col items-end">
            <p className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#06B6D4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              <span>DIVISION 02 // REAL HARDWARE</span>
              <Cpu className="h-3.5 w-3.5" />
            </p>
            <h3 className="mt-3 font-display text-4xl leading-[0.88] tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] sm:text-6xl">
              PHYSICAL VAULT
            </h3>
            <p className="mt-3 max-w-sm font-serif text-xl italic text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              Gaming PCs, PS5 Pro, RTX 5090 GPUs, 4K OLED displays, SSDs, and
              pro studio gear.
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <Link
              href="/marketplace/physical"
              className="group inline-flex items-center gap-2.5 border border-[#06B6D4] bg-[#060608]/70 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#06B6D4] backdrop-blur-xs transition-colors hover:bg-[#06B6D4] hover:text-[#04161A]"
            >
              <span>EXPLORE PHYSICAL</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </motion.div>
      </div>

      {/* CENTER CLASH IMPACT FLASH & LASER SEAM */}
      <motion.div
        initial={{ opacity: 0, scale: 0.4 }}
        whileInView={{ opacity: [0, 0.9, 0], scale: [0.4, 1.5, 1.8] }}
        viewport={{ once: true, amount: 0.45 }}
        transition={{ duration: 0.9, delay: 0.35, ease: "easeOut" }}
        className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-white/70 via-[#ea580c]/30 to-transparent blur-xl"
      />

      <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden -translate-x-1/2 items-center justify-center lg:flex">
        <motion.div
          style={{ scaleY: beamScaleY }}
          className="h-full w-[2px] origin-center bg-gradient-to-b from-[#F59E0B] via-white to-[#06B6D4] shadow-[0_0_24px_rgba(255,255,255,0.85)]"
        />

        <motion.div
          style={{ rotate: coreRotate }}
          className="absolute flex h-12 w-12 items-center justify-center border border-white/70 bg-[#060608]/85 shadow-[0_0_30px_rgba(245,158,11,0.55)] backdrop-blur-xs"
        >
          <span className="h-2.5 w-2.5 bg-gradient-to-tr from-[#F59E0B] to-[#06B6D4]" />
        </motion.div>
      </div>

      {/* Horizontal animated division line on mobile/tablet */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-1/2 right-0 left-0 z-20 h-[2px] origin-center bg-gradient-to-r from-[#F59E0B] via-white to-[#06B6D4] lg:hidden"
      />
    </section>
  );
}
