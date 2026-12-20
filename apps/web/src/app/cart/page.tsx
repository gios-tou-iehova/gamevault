"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";

type CartItem = {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    slug: string;
    price: string | number;
    currency: string;
    image_url?: string | null;
  };
};

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadCart() {
    const token = localStorage.getItem("gamevault_token");

    if (!token) {
      setMessage("Please sign in to view your cart.");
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
      setItems(Array.isArray(cartData) ? cartData : cartData.items ?? []);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not load your cart."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        void loadCart();
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function updateQuantity(id: number, quantity: number) {
    if (quantity < 1) return;

    const token = localStorage.getItem("gamevault_token");

    try {
      const response = await fetch(`${API}/cart/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update quantity.");
      }

      await loadCart();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Update failed.");
    }
  }

  async function removeItem(id: number) {
    const token = localStorage.getItem("gamevault_token");

    try {
      const response = await fetch(`${API}/cart/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Could not remove item.");
      }

      await loadCart();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Remove failed.");
    }
  }

  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.product.price) * item.quantity,
    0
  );

  const currency = items[0]?.product.currency || "USD";

  return (
    <main className="min-h-screen bg-[#fff7ed] px-6 pt-28 pb-12 text-[#1a0a00]">
      <SiteHeader />
      <div className="mx-auto max-w-5xl">
        <Link href="/products" className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#ea580c] hover:underline">
          ← Continue Shopping
        </Link>

        <h1 className="mt-6 font-display text-5xl font-bold text-[#1a0a00]">Your Shopping Cart</h1>

        {loading ? (
          <p className="mt-10 font-bold text-[#1a0a00]/70">Loading your cart...</p>
        ) : message && items.length === 0 ? (
          <div className="mt-10 border-2 border-[#1a0a00] bg-white p-8">
            <p className="font-bold text-[#1a0a00]">{message}</p>
            <Link href="/login" className="mt-4 inline-block font-mono text-xs font-bold uppercase text-[#ea580c] underline">
              Sign in
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 border-2 border-[#1a0a00] bg-white p-10 text-center">
            <p className="text-5xl">🛒</p>
            <h2 className="mt-5 text-2xl font-bold text-[#1a0a00]">Your cart is empty</h2>
            <p className="mt-2 font-semibold text-[#1a0a00]/70">
              Find something awesome in the marketplace.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-block bg-[#ea580c] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-white"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-wrap items-center gap-5 border-2 border-[#1a0a00]/20 bg-white p-5"
                >
                  {item.product.image_url ? (
                    <img
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="h-20 w-20 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-white/5 text-3xl">
                      🎮
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="font-bold hover:text-purple-400"
                    >
                      {item.product.name}
                    </Link>
                    <p className="mt-1 text-sm text-gray-400">
                      {item.product.currency} {Number(item.product.price).toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="rounded-lg border border-white/10 px-3 py-2 disabled:opacity-30"
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="rounded-lg border border-white/10 px-3 py-2"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-sm text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-xl font-bold">Order Summary</h2>
              <div className="mt-6 flex justify-between text-gray-400">
                <span>Items</span>
                <span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
              <div className="mt-4 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{currency} {total.toFixed(2)}</span>
              </div>
              <p className="mt-4 text-xs text-gray-500">
                Final charges and payment options are shown at checkout.
              </p>
              <Link
                href="/checkout"
                className="mt-6 block rounded-xl bg-purple-600 px-5 py-4 text-center font-bold hover:bg-purple-500"
              >
                Proceed to Checkout
              </Link>
            </aside>
          </div>
        )}

        {message && items.length > 0 && (
          <p className="mt-5 text-sm text-red-400">{message}</p>
        )}
      </div>
    </main>
  );
}
