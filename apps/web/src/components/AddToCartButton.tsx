"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function AddToCartButton({
  productId,
}: {
  productId: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function addToCart() {
    const token = localStorage.getItem("gamevault_token");

    if (!token) {
      router.push(
        `/register?next=${encodeURIComponent(pathname || "/products")}&intent=${encodeURIComponent("Product Vault Purchase")}`
      );
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        "http://127.0.0.1:8000/api";

      const response = await fetch(`${apiUrl}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: productId,
          quantity: 1,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not add this item.");
      }

      setMessage("Added to your cart!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={addToCart}
        disabled={loading}
        className="mt-8 w-full cursor-pointer border border-[#ea580c] bg-[#ea580c] px-6 py-4 font-mono text-xs font-bold uppercase tracking-[0.22em] text-white transition hover:bg-transparent hover:text-[#ea580c] disabled:opacity-50"
      >
        {loading ? "ADDING TO CART..." : "ADD TO CART"}
      </button>

      {message && (
        <p className="mt-3 text-sm text-gray-300">{message}</p>
      )}
    </div>
  );
}
