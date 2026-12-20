"use client";

import { CheckCircle2, ShieldCheck } from "lucide-react";

interface PaymentMethod3DShowcaseProps {
  method: "btc" | "itunes";
  amountDisplay: string;
  btcAmount?: string;
  detectedBrandKey?: string | null;
  detectedBrandLabel?: string | null;
}

export default function PaymentMethod3DShowcase({
  method,
  amountDisplay,
  detectedBrandKey,
  detectedBrandLabel,
}: PaymentMethod3DShowcaseProps) {
  // Removed floating BTC animation per user request
  if (method === "btc") {
    return null;
  }

  const isBrand = (key: string) => detectedBrandKey === key;

  return (
    <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#fb923c]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Accepted Retail Gift Cards · Auto-Detect</span>
          </p>
          <h3 className="mt-1 text-lg font-semibold text-white">
            {detectedBrandLabel
              ? `${detectedBrandLabel} Detected`
              : "Amazon, Apple, Steam, PlayStation, Xbox & Google Play"}
          </h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-200">
          Order Bill: {amountDisplay}
        </span>
      </div>

      {/* Static, Authentic Multi-Brand Retail Gift Card Grid (Zero Animation) */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {/* 1. Amazon Gift Card (Authentic Retail Design) */}
        <div
          className={`relative overflow-hidden rounded-xl border bg-[#232F3E] p-3 text-white transition ${
            isBrand("amazon")
              ? "border-emerald-400 ring-2 ring-emerald-400/40"
              : "border-white/10"
          }`}
        >
          <div className="flex h-16 flex-col justify-between">
            <span className="text-[10px] font-medium text-zinc-300">
              gift card
            </span>
            <div>
              <p className="text-base font-bold tracking-tight text-white">
                amazon
              </p>
              <svg
                viewBox="0 0 80 12"
                className="mt-0.5 h-2.5 w-14 text-[#FF9900]"
                fill="none"
              >
                <path
                  d="M2 3 C 24 12, 54 12, 74 4"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M68 2 L 76 4 L 71 10"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          {isBrand("amazon") && (
            <span className="absolute top-2 right-2 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* 2. Apple Gift Card (Official Apple Asset) */}
        <div
          className={`relative overflow-hidden rounded-xl border bg-white ${
            isBrand("apple_itunes")
              ? "border-emerald-400 ring-2 ring-emerald-400/40"
              : "border-white/10"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/gift-cards/apple-gift-card.jpg"
            alt="Apple Gift Card"
            className="h-[88px] w-full object-cover"
          />
          {isBrand("apple_itunes") && (
            <span className="absolute top-2 right-2 rounded-full bg-black/70 p-0.5 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* 3. Steam Wallet Gift Card (Official Steam Asset) */}
        <div
          className={`relative overflow-hidden rounded-xl border bg-[#1b2838] ${
            isBrand("steam")
              ? "border-emerald-400 ring-2 ring-emerald-400/40"
              : "border-white/10"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/gift-cards/steam-gift-card.png"
            alt="Steam Gift Card"
            className="h-[88px] w-full object-cover"
          />
          {isBrand("steam") && (
            <span className="absolute top-2 right-2 rounded-full bg-black/70 p-0.5 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* 4. PlayStation Store Gift Card */}
        <div
          className={`relative overflow-hidden rounded-xl border bg-gradient-to-br from-[#00439C] to-[#0070D1] p-3 text-white ${
            isBrand("playstation")
              ? "border-emerald-400 ring-2 ring-emerald-400/40"
              : "border-white/10"
          }`}
        >
          <div className="flex h-16 flex-col justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
              PS Store
            </span>
            <div>
              <p className="text-sm font-bold leading-tight text-white">
                PlayStation
              </p>
              <p className="text-[10px] text-sky-100/80">Wallet Top-Up</p>
            </div>
          </div>
          {isBrand("playstation") && (
            <span className="absolute top-2 right-2 text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* 5. Xbox Gift Card */}
        <div
          className={`relative overflow-hidden rounded-xl border bg-gradient-to-br from-[#107C10] to-[#0B5A0B] p-3 text-white ${
            isBrand("xbox")
              ? "border-emerald-400 ring-2 ring-emerald-400/40"
              : "border-white/10"
          }`}
        >
          <div className="flex h-16 flex-col justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
              Microsoft
            </span>
            <div>
              <p className="text-base font-bold leading-tight text-white">
                XBOX
              </p>
              <p className="text-[10px] text-emerald-100/80">Gift Card</p>
            </div>
          </div>
          {isBrand("xbox") && (
            <span className="absolute top-2 right-2 text-emerald-200">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* 6. Google Play Gift Card */}
        <div
          className={`relative overflow-hidden rounded-xl border bg-white p-3 text-zinc-900 ${
            isBrand("google_play")
              ? "border-emerald-400 ring-2 ring-emerald-400/40"
              : "border-white/10"
          }`}
        >
          <div className="flex h-16 flex-col justify-between">
            <div className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#4285F4]" />
              <span className="h-2.5 w-2.5 rounded-xs bg-[#34A853]" />
              <span className="h-2.5 w-2.5 rounded-xs bg-[#FBBC05]" />
              <span className="h-2.5 w-2.5 rounded-xs bg-[#EA4335]" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-zinc-900">
                Google Play
              </p>
              <p className="text-[10px] text-zinc-500">Gift Card</p>
            </div>
          </div>
          {isBrand("google_play") && (
            <span className="absolute top-2 right-2 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
