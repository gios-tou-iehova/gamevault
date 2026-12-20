"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Cpu } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { MarketplaceSection } from "@/components/MarketplaceSection";
import { MagazineFooter } from "@/components/MagazineFooter";

function DigitalMarketplaceView() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category") || "";

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white">
      <SiteHeader />

      <div className="border-b border-white/15 bg-[#0B0B0D] px-4 pt-24 pb-4 md:px-10 md:pt-28">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
          <div className="flex items-center gap-3 text-white/70">
            <Link href="/" className="hover:text-white">
              HOME
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-white">
              MARKETPLACE
            </Link>
            <span>/</span>
            <span className="text-[#06B6D4]">DIGITAL</span>
          </div>

          <Link
            href="/marketplace/physical"
            className="inline-flex items-center gap-2 text-[#ea580c] hover:underline"
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>SWITCH TO PHYSICAL MARKETPLACE</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <main>
        <MarketplaceSection
          key={category}
          type="digital"
          initialCategory={category}
          showDedicatedPageLink={false}
        />
      </main>

      <MagazineFooter />
    </div>
  );
}

export default function DigitalMarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0B0B0D] font-mono text-xs uppercase tracking-[0.25em] text-[#06B6D4]">
          LOADING DIGITAL MARKETPLACE...
        </div>
      }
    >
      <DigitalMarketplaceView />
    </Suspense>
  );
}
