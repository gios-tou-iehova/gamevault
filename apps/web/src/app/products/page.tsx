import { Suspense } from "react";
import Link from "next/link";
import { Cpu, KeyRound } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { DigitalPhysicalDivider } from "@/components/DigitalPhysicalDivider";
import { MarketplaceSection } from "@/components/MarketplaceSection";
import { MagazineFooter } from "@/components/MagazineFooter";

export default function ProductsPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white">
      <SiteHeader />

      {/* Marketplace Split Navigation Banner */}
      <section className="border-b border-[#ea580c] bg-[#0B0B0D] px-4 pt-28 pb-12 md:px-10 md:pt-32 md:pb-16">
        <div className="mx-auto max-w-[1600px]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#ea580c]">
            GAMEVAULT MARKETPLACE // TWO DIVISIONS
          </p>
          <h1 className="mt-2 font-display text-5xl leading-[0.88] tracking-tight sm:text-7xl">
            CHOOSE YOUR MARKETPLACE
          </h1>
          <p className="mt-3 max-w-2xl font-serif text-xl italic text-white/75 sm:text-2xl">
            Browse our Digital Marketplace for instant keys, subscriptions &amp;
            currencies, or our Physical Marketplace for hardware, consoles &amp;
            gear.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <a
              href="#digital"
              className="group flex items-center justify-between border border-[#06B6D4]/50 bg-white/[0.03] p-6 transition-colors hover:border-[#06B6D4] hover:bg-[#06B6D4]/10"
            >
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#06B6D4]">
                  <KeyRound className="h-3.5 w-3.5" />
                  DIVISION 01
                </p>
                <h2 className="mt-2 font-display text-3xl tracking-tight text-white">
                  DIGITAL MARKETPLACE
                </h2>
                <p className="mt-1 text-xs text-white/65">
                  6 categories · Games, DLCs, Subscriptions, Currencies, Codes &amp; Services
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#06B6D4]">
                JUMP ↓
              </span>
            </a>

            <a
              href="#physical"
              className="group flex items-center justify-between border border-[#ea580c]/50 bg-[#fff7ed] p-6 text-[#1a0a00] transition-colors hover:border-[#ea580c]"
            >
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ea580c]">
                  <Cpu className="h-3.5 w-3.5" />
                  DIVISION 02
                </p>
                <h2 className="mt-2 font-display text-3xl tracking-tight">
                  PHYSICAL MARKETPLACE
                </h2>
                <p className="mt-1 text-xs text-[#1a0a00]/70">
                  18 categories · Gaming PCs, Laptops, PS5/Pro, Xbox, Switch 2, Steam Deck, Monitors, OLED TVs, GPUs, SSDs, NAS &amp; Gear
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#ea580c]">
                JUMP ↓
              </span>
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-4 font-mono text-[11px] uppercase tracking-[0.2em]">
            <Link
              href="/marketplace/digital"
              className="text-[#06B6D4] underline underline-offset-4 hover:opacity-80"
            >
              DEDICATED DIGITAL PAGE →
            </Link>
            <Link
              href="/marketplace/physical"
              className="text-[#ea580c] underline underline-offset-4 hover:opacity-80"
            >
              DEDICATED PHYSICAL PAGE →
            </Link>
          </div>
        </div>
      </section>

      <main>
        <Suspense fallback={null}>
          <MarketplaceSection type="digital" sectionId="digital" />
          <DigitalPhysicalDivider />
          <MarketplaceSection type="physical" sectionId="physical" />
        </Suspense>
      </main>

      <MagazineFooter />
    </div>
  );
}
