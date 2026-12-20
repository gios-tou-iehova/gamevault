"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, KeyRound } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { MarketplaceSection } from "@/components/MarketplaceSection";
import { MagazineFooter } from "@/components/MagazineFooter";

function PhysicalMarketplaceView() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category") || "";

  return (
    <div className="min-h-screen bg-[#fff7ed] text-[#1a0a00]">
      <SiteHeader />

      <div className="border-b border-[#ea580c]/25 bg-[#fff7ed] px-4 pt-24 pb-4 md:px-10 md:pt-28">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
          <div className="flex items-center gap-3 text-[#1a0a00]/70">
            <Link href="/" className="hover:text-[#1a0a00]">
              HOME
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-[#1a0a00]">
              MARKETPLACE
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#ea580c]">PHYSICAL</span>
          </div>

          <Link
            href="/marketplace/digital"
            className="inline-flex items-center gap-2 font-semibold text-[#0891B2] hover:underline"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>SWITCH TO DIGITAL MARKETPLACE</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <main>
        <MarketplaceSection
          key={category}
          type="physical"
          initialCategory={category}
          showDedicatedPageLink={false}
        />
      </main>

      <MagazineFooter />
    </div>
  );
}

export default function PhysicalMarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fff7ed] font-mono text-xs uppercase tracking-[0.25em] text-[#ea580c]">
          LOADING PHYSICAL MARKETPLACE...
        </div>
      }
    >
      <PhysicalMarketplaceView />
    </Suspense>
  );
}
