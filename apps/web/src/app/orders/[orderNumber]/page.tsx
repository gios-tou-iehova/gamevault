"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";

type OrderItem = {
  id: number;
  product_name: string;
  unit_price: string | number;
  quantity: number;
  subtotal: string | number;
};

type Order = {
  id: number;
  order_number: string;
  subtotal: string | number;
  total: string | number;
  currency: string;
  status: string;
  payment_status: string;
  customer_note?: string | null;
  created_at: string;
  items: OrderItem[];
};

function OrderDetailsInner() {
  const params = useParams();
  const orderNumber = params.orderNumber as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadOrder() {
      const token = localStorage.getItem("gamevault_token");

      if (!token) {
        setMessage("Please sign in to view this order.");
        setLoading(false);
        return;
      }

      try {
        const api =
          process.env.NEXT_PUBLIC_API_URL ||
          "http://127.0.0.1:8000/api";

        const response = await fetch(
          `${api}/orders/${encodeURIComponent(orderNumber)}`,
          {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Could not load order.");
        }

        setOrder(result.data?.order ?? result.data ?? result.order ?? null);
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Could not load order."
        );
      } finally {
        setLoading(false);
      }
    }

    loadOrder();
  }, [orderNumber]);

  return (
    <main className="min-h-screen bg-[#fff7ed] px-6 pt-28 pb-12 text-[#1a0a00]">
      <SiteHeader />
      <div className="mx-auto max-w-5xl">
        <Link href="/orders" className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#ea580c] hover:underline">
          ← Back to My Orders
        </Link>

        <h1 className="mt-6 font-display text-5xl font-bold text-[#1a0a00]">Order Details</h1>

        {loading ? (
          <p className="mt-8 font-bold text-[#1a0a00]/70">Loading order...</p>
        ) : message ? (
          <div className="mt-8 border-2 border-[#1a0a00] bg-white p-6">
            <p className="font-bold text-red-600">{message}</p>
            <Link href="/login" className="mt-4 inline-block font-mono text-xs font-bold uppercase text-[#ea580c] underline">
              Sign in →
            </Link>
          </div>
        ) : !order ? (
          <p className="mt-8 font-bold text-[#1a0a00]/70">Order not found.</p>
        ) : (
          <>
            <section className="mt-8 border-2 border-[#1a0a00] bg-white p-6">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-400">Order number</p>
                  <h2 className="mt-1 text-xl font-bold">
                    {order.order_number}
                  </h2>
                </div>

                <div>
                  <p className="text-sm text-gray-400">Order date</p>
                  <p className="mt-1 font-semibold">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-white/5 p-4">
                  <p className="text-sm text-gray-400">Order status</p>
                  <p className="mt-2 font-bold">{order.status}</p>
                </div>

                <div className="rounded-xl bg-white/5 p-4">
                  <p className="text-sm text-gray-400">Payment status</p>
                  <p className="mt-2 font-bold">{order.payment_status}</p>
                </div>
              </div>
            </section>

            <section className="mt-8 rounded-2xl border border-white/10 p-6">
              <h2 className="text-xl font-bold">Purchased Items</h2>

              <div className="mt-6 space-y-5">
                {(order.items ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap justify-between gap-4 border-b border-white/10 pb-4"
                  >
                    <div>
                      <p className="font-semibold">{item.product_name}</p>
                      <p className="mt-1 text-sm text-gray-400">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="font-bold">
                      {order.currency}{" "}
                      {Number(item.subtotal).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-between text-xl font-black">
                <span>Total</span>
                <span>
                  {order.currency} {Number(order.total).toFixed(2)}
                </span>
              </div>

              {order.customer_note && (
                <div className="mt-6 rounded-xl bg-white/5 p-4">
                  <p className="text-sm text-gray-400">Your order note</p>
                  <p className="mt-2">{order.customer_note}</p>
                </div>
              )}
            </section>

            {order.payment_status !== "paid" && (
              <section className="mt-8 rounded-2xl border border-purple-500/30 bg-purple-500/5 p-6">
                <h2 className="text-xl font-bold">Payment Required</h2>
                <p className="mt-2 text-sm text-gray-400">
                  Your payment has not yet been confirmed.
                </p>

                <Link
                  href={`/orders/${encodeURIComponent(order.order_number)}/payment`}
                  className="mt-5 inline-block rounded-xl bg-purple-600 px-6 py-3 font-bold hover:bg-purple-500"
                >
                  Continue to Payment →
                </Link>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fff7ed] px-6 pt-28 font-mono text-xs font-bold text-[#1a0a00]">
          LOADING ORDER...
        </div>
      }
    >
      <OrderDetailsInner />
    </Suspense>
  );
}
