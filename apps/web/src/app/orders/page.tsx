"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Clock,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { getApiUrl, getStoredToken } from "@/lib/auth";

type OrderItem = {
  id: number;
  product_name: string;
  quantity: number;
  subtotal: string | number;
  intake_details?: Record<string, string> | null;
  product?: {
    slug?: string | null;
    image_url?: string | null;
    product_type?: string | null;
    platform?: string | null;
  } | null;
};

type Order = {
  id: number;
  order_number: string;
  total: string | number;
  currency: string;
  status: string;
  payment_status: string;
  created_at: string;
  items?: OrderItem[];
};

function StatusBadge({ value }: { value: string }) {
  const v = value.toLowerCase();
  const green = ["paid", "completed", "delivered", "confirmed", "approved"].some(
    (k) => v.includes(k)
  );
  const red = ["unpaid", "failed", "rejected", "cancelled"].some((k) =>
    v.includes(k)
  );
  const cls = green
    ? "border-emerald-500/25 bg-emerald-500/15 text-emerald-300"
    : red
      ? "border-rose-500/25 bg-rose-500/15 text-rose-300"
      : "border-amber-500/25 bg-amber-500/15 text-amber-300";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${cls}`}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "paid">("all");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadOrders() {
      const token = getStoredToken();
      if (!token) {
        setMessage("Please sign in to view your orders.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${getApiUrl()}/orders`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Could not load orders.");
        }

        const data = result.data;
        setOrders(Array.isArray(data) ? data : data.data ?? []);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Loading failed.");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    if (filter === "all") return orders;
    if (filter === "paid") {
      return orders.filter((o) => o.payment_status === "paid");
    }
    return orders.filter((o) => o.payment_status !== "paid");
  }, [orders, filter]);

  const pendingCount = orders.filter((o) => o.payment_status !== "paid").length;
  const paidCount = orders.filter((o) => o.payment_status === "paid").length;

  return (
    <div className="relative min-h-screen bg-[#08080a] text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-[-10%] h-[480px] w-[480px] rounded-full bg-[#ea580c]/[0.09] blur-[140px]" />
      </div>

      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#fb923c]">
              GameVault Order Ledger
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Track every digital drop, pending checkout, and hardware courier shipment.
            </p>
          </div>

          {orders.length > 0 && (
            <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#111114] p-1">
              {(
                [
                  { id: "all", label: `All (${orders.length})` },
                  { id: "pending", label: `Pending (${pendingCount})` },
                  { id: "paid", label: `Paid (${paidCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    filter === tab.id
                      ? "bg-[#ea580c] text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        {loading ? (
          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-32 animate-pulse rounded-3xl border border-white/[0.06] bg-[#111114]"
              />
            ))}
          </div>
        ) : message ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-[#111114] p-8 text-center">
            <p className="text-base font-medium text-white">{message}</p>
            <Link
              href="/login?next=/orders"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-5 py-2.5 text-xs font-semibold text-white"
            >
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-zinc-600" />
            <h2 className="mt-4 text-lg font-semibold text-white">
              No orders in this view
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Browse the digital or physical marketplace to place a new order.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-5 py-2.5 text-xs font-semibold text-white"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {filteredOrders.map((order, idx) => {
              const items = order.items || [];
              const firstItem = items[0];
              const thumb = firstItem?.product?.image_url || null;
              const eta = firstItem?.intake_details?.estimated_eta;
              const dist = firstItem?.intake_details?.distance_km;

              return (
                <motion.article
                  key={order.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
                  className="group rounded-3xl border border-white/[0.08] bg-[#111114]/95 p-5 transition-all hover:border-[#ea580c]/40 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    {/* Left: Product Thumbnail + Order Details */}
                    <div className="flex items-start gap-4">
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt={firstItem?.product_name || order.order_number}
                          className="h-20 w-28 shrink-0 rounded-2xl border border-white/10 bg-black/50 object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                          <Package className="h-7 w-7 text-[#ea580c]" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#fb923c]">
                            {order.order_number}
                          </span>
                          <StatusBadge value={order.status} />
                          <StatusBadge value={order.payment_status} />
                        </div>

                        <h2 className="mt-1.5 text-base font-semibold text-white">
                          {firstItem
                            ? `${firstItem.product_name}${items.length > 1 ? ` + ${items.length - 1} more` : ""}`
                            : "GameVault Order"}
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-zinc-500" />
                            {new Date(order.created_at).toLocaleDateString()}
                          </span>
                          {eta && (
                            <span className="inline-flex items-center gap-1 text-emerald-300">
                              <MapPin className="h-3.5 w-3.5" />
                              {eta}
                              {dist ? ` · ${dist}` : ""}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Price + Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4 md:flex-col md:items-end md:border-t-0 md:pt-0">
                      <p className="text-xl font-semibold tabular-nums text-white">
                        ${Number(order.total).toFixed(2)}{" "}
                        <span className="text-xs font-normal text-zinc-400">
                          {order.currency}
                        </span>
                      </p>

                      <div className="flex items-center gap-2">
                        {order.payment_status !== "paid" ? (
                          <Link
                            href={`/orders/${encodeURIComponent(order.order_number)}/payment`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(234,88,12,0.3)] transition hover:bg-[#c2410c]"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            <span>Pay Now</span>
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verified
                          </span>
                        )}

                        <Link
                          href={`/orders/${encodeURIComponent(order.order_number)}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/10 hover:text-white"
                        >
                          <span>Details</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
