"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Film,
  Image as ImageIcon,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { EditorialPlate, VaultItem } from "@/data/vault-data";

export interface BagLineItem {
  item: VaultItem;
  quantity: number;
}

interface VaultDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: BagLineItem[];
  onUpdateQty: (sku: string, delta: number) => void;
  onRemove: (sku: string) => void;
  onClear: () => void;
}

export function VaultDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
}: VaultDrawerProps) {
  const [reservedRef, setReservedRef] = useState<string | null>(null);

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );

  const handleReserve = () => {
    const code = `GV-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setReservedRef(code);
    onClear();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1a0a00]/70 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col justify-between border-l border-[#ea580c] bg-[#fff7ed] text-[#1a0a00]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#ea580c] px-6 py-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#ea580c]">
                  ISSUE 04 // MANIFEST
                </p>
                <h2 className="font-display text-3xl tracking-tight text-[#1a0a00]">
                  YOUR VAULT BAG
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer border border-[#ea580c] p-2 text-[#ea580c] transition-colors hover:bg-[#ea580c] hover:text-white"
                aria-label="Close vault drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {reservedRef ? (
                <div className="border border-[#ea580c] bg-[#ea580c] p-6 text-white">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/70">
                    ALLOCATION CONFIRMED
                  </p>
                  <h3 className="mt-2 font-display text-4xl">
                    VAULT RESERVED
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/90">
                    Manifest reference{" "}
                    <span className="font-mono font-semibold text-white">
                      {reservedRef}
                    </span>{" "}
                    has been staged for dispatch. Non-visual keys unlock at
                    checkout; physical artifacts ship in archival packaging.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReservedRef(null);
                      onClose();
                    }}
                    className="mt-6 w-full cursor-pointer border border-white bg-white py-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#ea580c] hover:bg-transparent hover:text-white"
                  >
                    RETURN TO ISSUE 04
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <p className="font-serif text-3xl italic text-[#1a0a00]">
                    Your vault manifest is empty.
                  </p>
                  <p className="mt-2 max-w-xs font-mono text-[11px] uppercase tracking-[0.18em] text-[#ea580c]">
                    Select visual collectibles or non-visual digital editions
                    from the catalog.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#ea580c]/15">
                  {items.map(({ item, quantity }) => (
                    <div key={item.sku} className="flex gap-4 py-4">
                      <div className="relative h-20 w-24 shrink-0 overflow-hidden border border-[#ea580c]">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#ea580c]">
                              {item.category} · {item.sku}
                            </span>
                            <h4 className="font-display text-lg leading-tight text-[#1a0a00]">
                              {item.title}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(item.sku)}
                            className="cursor-pointer p-1 text-[#ea580c]/60 hover:text-[#ea580c]"
                            aria-label={`Remove ${item.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#ea580c]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.sku, -1)}
                              className="cursor-pointer px-2 py-1 text-[#ea580c] hover:bg-[#ea580c] hover:text-white"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 font-mono text-xs text-[#1a0a00]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.sku, 1)}
                              className="cursor-pointer px-2 py-1 text-[#ea580c] hover:bg-[#ea580c] hover:text-white"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="font-mono text-sm font-semibold text-[#ea580c]">
                            ${(item.price * quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#ea580c] bg-[#fff7ed] px-6 py-5">
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-[#1a0a00]">
                  <span>ESTIMATED SUBTOTAL</span>
                  <span className="text-xl font-bold text-[#ea580c]">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleReserve}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 border border-[#ea580c] bg-[#ea580c] py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#fff7ed] hover:text-[#ea580c]"
                >
                  <span>RESERVE VAULT ALLOCATION</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

interface PlateDossierModalProps {
  plate: EditorialPlate | null;
  onClose: () => void;
}

function PlateDossierContent({
  plate,
  onClose,
}: {
  plate: EditorialPlate;
  onClose: () => void;
}) {
  const [mediaMode, setMediaMode] = useState<"photo" | "video">("photo");
  const hasVideo = Boolean(plate.video);
  const primaryHref = plate.targetHref || "/marketplace/digital";
  const secondaryHref = plate.secondaryHref || "/marketplace/physical";

  return (
    <motion.div
      initial={{ opacity: 0, y: 34, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="relative z-10 w-full max-w-5xl overflow-hidden border border-[#ea580c] bg-[#0f0f0f] text-white shadow-[0_28px_90px_rgba(234,88,12,0.32)]"
    >
      {/* Top dossier bar */}
      <div className="flex items-center justify-between border-b border-[#ea580c]/25 bg-[#160a03] px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.24em]">
        <span className="flex items-center gap-2 text-[#fdba74]">
          <Sparkles className="h-3.5 w-3.5 text-[#ea580c]" />
          <span>{`${plate.index} // ${plate.edition}`}</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer border border-[#ea580c]/50 p-1.5 text-[#ea580c] transition-colors hover:bg-[#ea580c] hover:text-white"
          aria-label="Close dossier modal"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid max-h-[82vh] overflow-y-auto md:grid-cols-12">
        {/* Left media showcase */}
        <div className="relative aspect-[16/10] bg-black md:col-span-7 md:aspect-auto md:min-h-[430px]">
          {mediaMode === "video" && hasVideo ? (
            <video
              key={plate.video}
              src={plate.video}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <Image
              src={plate.image}
              alt={plate.title}
              fill
              sizes="(max-width: 768px) 100vw, 58vw"
              className="object-cover"
              priority
            />
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f0f0f]/80 via-transparent to-transparent" />

          {/* Bottom-left badge */}
          <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
            {plate.tag && (
              <span className="border border-[#ea580c] bg-[#ea580c] px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white">
                {plate.tag}
              </span>
            )}
            {plate.platform && (
              <span className="border border-white/25 bg-black/75 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/90 backdrop-blur-xs">
                {plate.platform}
              </span>
            )}
          </div>

          {/* Photo / 4K Clip switcher when video exists */}
          {hasVideo && (
            <div className="absolute top-4 right-4 flex items-center gap-1 border border-[#ea580c]/50 bg-black/80 p-1 backdrop-blur-xs">
              <button
                type="button"
                onClick={() => setMediaMode("photo")}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  mediaMode === "photo"
                    ? "bg-[#ea580c] text-white"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <ImageIcon className="h-3 w-3" />
                <span>CARD ART</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaMode("video")}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  mediaMode === "video"
                    ? "bg-[#ea580c] text-white"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Film className="h-3 w-3" />
                <span>4K CLIP</span>
              </button>
            </div>
          )}
        </div>

        {/* Right dossier details */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="flex flex-col justify-between p-6 md:col-span-5 md:p-8"
        >
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#ea580c]">
              VERIFIED GAMEVAULT DOSSIER · {plate.year}
            </span>
            <h3 className="mt-2 font-display text-4xl leading-[0.92] text-white sm:text-5xl">
              {plate.title}
            </h3>
            <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#fdba74]">
              {plate.subtitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/85">
              {plate.quote}
            </p>

            <div className="mt-6 space-y-3.5 border-t border-[#ea580c]/20 pt-5">
              <div className="border-l-2 border-[#ea580c] pl-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ea580c]">
                  NON-VISUAL // DIGITAL DROP
                </span>
                <p className="mt-1 text-sm font-medium text-white">
                  {plate.nonVisualDrop}
                </p>
              </div>
              <div className="border-l-2 border-white/30 pl-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/60">
                  VISUAL // PAIRED HARDWARE
                </span>
                <p className="mt-1 text-sm font-medium text-white/90">
                  {plate.visualDrop}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 space-y-3 border-t border-[#ea580c]/20 pt-5">
            <div className="flex items-end justify-between">
              <div>
                <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-[#ea580c]">
                  GAMEVAULT RUSH PRICE FROM
                </span>
                <span className="font-mono text-2xl font-bold text-white">
                  {plate.priceFrom}
                </span>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-emerald-400">
                ● IN STOCK · INSTANT DISPATCH
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
              <Link
                href={primaryHref}
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 border border-[#ea580c] bg-[#ea580c] px-4 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-transparent hover:text-[#ea580c]"
              >
                <span>{plate.ctaLabel || "OPEN VERIFIED DROP"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                href={secondaryHref}
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 border border-white/25 bg-white/5 px-4 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#1a0a00]"
              >
                <span>PAIRED GEAR</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function PlateDossierModal({ plate, onClose }: PlateDossierModalProps) {
  useEffect(() => {
    if (!plate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [plate, onClose]);

  return (
    <AnimatePresence>
      {plate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${plate.title} dossier`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0d0501]/85 backdrop-blur-sm"
          />

          <PlateDossierContent key={plate.id} plate={plate} onClose={onClose} />
        </div>
      )}
    </AnimatePresence>
  );
}
