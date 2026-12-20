import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Cpu, KeyRound, ShieldCheck, Sparkles } from "lucide-react";
import ProductAcquisitionForm from "@/components/ProductAcquisitionForm";
import ProductMediaStage from "@/components/ProductMediaStage";
import MemberProductGate from "@/components/MemberProductGate";
import SiteHeader from "@/components/SiteHeader";
import { MagazineFooter } from "@/components/MagazineFooter";

type Product = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  category: string;
  product_type: string;
  platform?: string | null;
  price: string | number;
  currency: string;
  image_url?: string | null;
  stock?: number | null;
};

type ProductResponse = {
  success: boolean;
  data: Product;
};

async function getProduct(slug: string): Promise<Product | null> {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

  try {
    const response = await fetch(
      `${apiUrl}/products/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    );

    if (response.status === 404) return null;
    if (!response.ok) return null;

    const result: ProductResponse = await response.json();
    return result.data ?? null;
  } catch {
    return null;
  }
}

async function ProductDetailsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) notFound();

  const isPhysical = product.product_type?.toLowerCase() === "physical";
  const marketplaceHref = isPhysical
    ? "/marketplace/physical"
    : "/marketplace/digital";

  return (
    <MemberProductGate slug={product.slug} productName={product.name}>
      {/* Clean Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5 text-xs font-medium">
        <Link
          href={marketplaceHref}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-zinc-200 transition hover:border-[#ea580c]/60 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#ea580c]" />
          <span>
            {isPhysical ? "Back to Physical Hardware" : "Back to Digital Store"}
          </span>
        </Link>

        <Link
          href="/products"
          className="text-zinc-400 transition hover:text-white"
        >
          All Marketplaces
        </Link>
      </div>

      {/* Main Bento Layout */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Sticky Media Showcase */}
        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <ProductMediaStage product={product} />
        </div>

        {/* Right: Product Info + Intake Form */}
        <section className="space-y-6 lg:col-span-6">
          <div className="rounded-3xl border border-white/[0.08] bg-[#111114]/90 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ea580c]/30 bg-[#ea580c]/15 px-3 py-1 text-[11px] font-medium text-[#fdba74]">
                {isPhysical ? (
                  <Cpu className="h-3.5 w-3.5" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5" />
                )}
                <span>
                  {isPhysical ? "Physical Hardware" : "Digital Drop"} ·{" "}
                  {product.category.replace(/-/g, " ")}
                </span>
              </span>

              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Verified Listing</span>
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
              Platform: {product.platform || "Multi-Platform"}
            </p>

            {product.description && (
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                {product.description}
              </p>
            )}

            {/* Price & Stock Strip */}
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <div>
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#fb923c]">
                  <Sparkles className="h-3.5 w-3.5" />
                  GameVault Rush Price
                </span>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-white">
                  ${Number(product.price).toFixed(2)}{" "}
                  <span className="text-sm font-normal text-zinc-400">
                    {product.currency}
                  </span>
                </p>
              </div>

              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-zinc-200">
                {product.stock === null || product.stock === undefined
                  ? "In Stock"
                  : product.stock > 0
                    ? `${product.stock} Available`
                    : "Out of Stock"}
              </span>
            </div>
          </div>

          <ProductAcquisitionForm product={product} />
        </section>
      </div>
    </MemberProductGate>
  );
}

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="relative min-h-screen bg-[#08080a] text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-[-10%] h-[500px] w-[500px] rounded-full bg-[#ea580c]/[0.08] blur-[140px]" />
      </div>

      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-[1380px] px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="h-[460px] animate-pulse rounded-3xl border border-white/[0.06] bg-[#111114] lg:col-span-6" />
              <div className="h-[460px] animate-pulse rounded-3xl border border-white/[0.06] bg-[#111114] lg:col-span-6" />
            </div>
          }
        >
          <ProductDetailsContent params={params} />
        </Suspense>
      </main>

      <MagazineFooter />
    </div>
  );
}
