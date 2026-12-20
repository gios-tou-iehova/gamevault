"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";

type CartItem = {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: string | number;
    currency: string;
  };
};

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function CheckoutPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItem[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    async function loadCart() {
      const token = localStorage.getItem("gamevault_token");

      if (!token) {
        setMessage("Please sign in before checking out.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API}/cart`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Could not load your cart.");
        }

        const cartData = result.data;
        setItems(
          Array.isArray(cartData) ? cartData : cartData.items ?? []
        );
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Could not load cart."
        );
      } finally {
        setLoading(false);
      }
    }

    loadCart();
  }, []);

  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.product.price) * item.quantity,
    0
  );

  const currency = items[0]?.product.currency || "USD";

  async function placeOrder() {
    const token = localStorage.getItem("gamevault_token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (items.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customer_note: note,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
          Object.values(result.errors || {}).flat().join(" ") ||
          "Checkout failed."
        );
      }

      const number =
        result.data?.order_number ||
        result.order?.order_number ||
        result.order_number ||
        "";

      setOrderNumber(number);
      setItems([]);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Checkout failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fff7ed] px-6 pt-28 pb-12 text-[#1a0a00]">
      <SiteHeader />
      <div className="mx-auto max-w-5xl">
        <Link href="/cart" className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#ea580c] hover:underline">
          ← Back to Cart
        </Link>

        <h1 className="mt-6 font-display text-5xl font-bold text-[#1a0a00]">Checkout</h1>

        {loading ? (
          <p className="mt-10 font-bold text-[#1a0a00]/70">Loading checkout...</p>
        ) : orderNumber ? (
          <section className="mt-10 border-2 border-[#1a0a00] bg-white p-8">
            <p className="text-4xl text-emerald-600">✓</p>
            <h2 className="mt-5 text-2xl font-bold text-[#1a0a00]">
              Your order has been created!
            </h2>
            <p className="mt-3 font-semibold text-[#1a0a00]/75">
              Your order number is:
            </p>
            <p className="mt-2 font-mono text-xl font-bold text-[#ea580c]">
              {orderNumber}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/orders/${encodeURIComponent(orderNumber)}/payment`}
                className="inline-block bg-[#ea580c] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-white"
              >
                Proceed to Payment →
              </Link>
              <Link
                href="/products"
                className="inline-block border-2 border-[#1a0a00] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#1a0a00]"
              >
                Continue Shopping
              </Link>
            </div>
          </section>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
            <section className="border-2 border-[#1a0a00]/20 bg-white p-6">
              <h2 className="text-xl font-bold text-[#1a0a00]">Your Items</h2>

              {items.length === 0 ? (
                <div className="mt-6">
                  <p className="text-gray-400">Your cart is empty.</p>
                  <Link
                    href="/products"
                    className="mt-4 inline-block text-purple-400"
                  >
                    Browse marketplace →
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 border-b border-white/10 pb-4"
                    >
                      <div>
                        <p className="font-semibold">
                          {item.product.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold">
                        {item.product.currency}{" "}
                        {(Number(item.product.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <label className="mt-8 block text-sm font-semibold">
                Order note (optional)
              </label>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={1000}
                rows={4}
                placeholder="Add any instructions for your order..."
                className="mt-3 w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white outline-none focus:border-purple-500"
              />

              {message && (
                <p className="mt-5 text-sm text-red-400">{message}</p>
              )}
            </section>

            <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-xl font-bold">Order Summary</h2>

              <div className="mt-6 flex justify-between text-gray-400">
                <span>Total items</span>
                <span>
                  {items.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>

              <div className="mt-5 flex justify-between border-t border-white/10 pt-5 text-lg font-bold">
                <span>Total</span>
                <span>
                  {currency} {total.toFixed(2)}
                </span>
              </div>

              <button
                onClick={placeOrder}
                disabled={submitting || items.length === 0}
                className="mt-8 w-full rounded-xl bg-purple-600 p-4 font-bold hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Creating Order..." : "Place Order"}
              </button>

              <p className="mt-4 text-xs leading-5 text-gray-500">
                Placing an order does not mean payment is confirmed.
                Payment instructions will be provided separately.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
