"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Box, Film, Image as ImageIcon, PackageOpen, Sparkles } from "lucide-react";
import { getProductShowcaseMedia } from "@/lib/product-media";

interface ProductMediaStageProps {
  product: {
    name: string;
    slug: string;
    category: string;
    product_type: string;
    image_url?: string | null;
  };
}

export default function ProductMediaStage({ product }: ProductMediaStageProps) {
  const media = useMemo(() => getProductShowcaseMedia(product), [product]);
  const [viewMode, setViewMode] = useState<"video" | "3d" | "photo">("video");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [videoFailed, setVideoFailed] = useState(false);

  const effectiveMode = viewMode === "video" && videoFailed ? "3d" : viewMode;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (effectiveMode !== "3d") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 18, ry: x * 22 });
  }

  return (
    <div className="space-y-4">
      {/* Sleek Mode Switcher Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#111114]/90 px-4 py-2.5 backdrop-blur-md">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300">
          <Sparkles className="h-3.5 w-3.5 text-[#ea580c]" />
          <span className="truncate">{media.clipLabel}</span>
        </span>

        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1">
          {!videoFailed && (
            <button
              type="button"
              onClick={() => setViewMode("video")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                effectiveMode === "video"
                  ? "bg-[#ea580c] text-white shadow-[0_2px_10px_rgba(234,88,12,0.4)]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Film className="h-3 w-3" />
              <span>Video</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
              effectiveMode === "3d"
                ? "bg-[#ea580c] text-white shadow-[0_2px_10px_rgba(234,88,12,0.4)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Box className="h-3 w-3" />
            <span>3D View</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("photo")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
              effectiveMode === "photo"
                ? "bg-[#ea580c] text-white shadow-[0_2px_10px_rgba(234,88,12,0.4)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <ImageIcon className="h-3 w-3" />
            <span>Photo</span>
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#0d0d11] shadow-[0_24px_64px_rgba(0,0,0,0.6)]"
        style={{ perspective: 1100 }}
      >
        {effectiveMode === "video" ? (
          <video
            key={media.videoUrl}
            src={media.videoUrl}
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : effectiveMode === "3d" ? (
          <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#19120e] via-[#101014] to-[#08080a] p-8">
            <div className="pointer-events-none absolute bottom-6 h-8 w-3/5 rounded-full bg-[#ea580c]/20 blur-2xl" />
            <motion.div
              animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative flex h-full w-full items-center justify-center"
            >
              {product.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="max-h-full max-w-full rounded-2xl object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.65)]"
                />
              ) : (
                <PackageOpen className="h-16 w-16 text-zinc-600" />
              )}
            </motion.div>

            <span className="pointer-events-none absolute right-4 bottom-4 rounded-full border border-white/10 bg-black/70 px-3 py-1 text-[10px] font-medium text-zinc-300 backdrop-blur-md">
              Move cursor to rotate 3D
            </span>
          </div>
        ) : product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-contain bg-[#0e0e12] p-4"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <PackageOpen className="h-14 w-14 text-zinc-600" />
          </div>
        )}
      </div>

      {/* Product Reference Thumbnail Strip */}
      {product.image_url && (
        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#111114]/90 p-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image_url}
            alt={product.name}
            className="h-16 w-24 shrink-0 rounded-xl border border-white/10 bg-black/40 object-cover"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#fb923c]">
              Verified Product Preview
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-white">
              {product.name}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
