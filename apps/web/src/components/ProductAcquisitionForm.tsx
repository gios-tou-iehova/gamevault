"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Bitcoin,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { getProductIntakeSchema } from "@/lib/intake-schemas";
import { getApiUrl, getStoredMember, getStoredToken } from "@/lib/auth";
import DeliveryLocationTracker, {
  type DetectedDeliveryLocation,
} from "@/components/DeliveryLocationTracker";

interface ProductAcquisitionFormProps {
  product: {
    id: number;
    name: string;
    slug: string;
    category: string;
    product_type: string;
    platform?: string | null;
    price: string | number;
    currency: string;
    stock?: number | null;
  };
}

export default function ProductAcquisitionForm({
  product,
}: ProductAcquisitionFormProps) {
  const router = useRouter();
  const schema = useMemo(() => getProductIntakeSchema(product), [product]);
  const storedMember = getStoredMember();
  const isPhysical = product.product_type?.toLowerCase() === "physical";

  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of schema.fields) {
      if (f.type === "select" && f.options?.length) {
        init[f.key] = f.options[0];
      } else if (f.key === "delivery_email" && storedMember?.email) {
        init[f.key] = storedMember.email;
      } else if (f.key === "country" && storedMember?.country) {
        init[f.key] = storedMember.country;
      } else if (f.key === "recipient_name" && storedMember?.name) {
        init[f.key] = storedMember.name;
      } else {
        init[f.key] = "";
      }
    }
    return init;
  });

  const [gpsLocation, setGpsLocation] =
    useState<DetectedDeliveryLocation | null>(null);
  const [courierNotes, setCourierNotes] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loadingMode, setLoadingMode] = useState<"direct" | "cart" | null>(
    null
  );
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  function handleLocationDetected(loc: DetectedDeliveryLocation) {
    setGpsLocation(loc);
    setValues((prev) => ({
      ...prev,
      shipping_address: loc.formattedAddress || prev.shipping_address || "",
      city_state_postal: loc.cityStatePostal || prev.city_state_postal || "",
      country: loc.country || prev.country || "",
    }));
    setMissingFields((prev) =>
      prev.filter(
        (lbl) =>
          !lbl.toLowerCase().includes("address") &&
          !lbl.toLowerCase().includes("city") &&
          !lbl.toLowerCase().includes("country")
      )
    );
  }

  function buildSubmissionPayload(): Record<string, string> {
    const merged: Record<string, string> = { ...values };
    if (isPhysical && gpsLocation) {
      merged.gps_lat = gpsLocation.lat.toFixed(5);
      merged.gps_lng = gpsLocation.lng.toFixed(5);
      merged.postal_code = gpsLocation.postalCode || merged.postal_code || "";
      merged.dispatch_hub = gpsLocation.hubName;
      merged.nearby_city = gpsLocation.nearbyCity;
      merged.distance_km = `${gpsLocation.distanceKm} km`;
      merged.estimated_eta = gpsLocation.etaLabel;
      merged.driver_status = gpsLocation.driverStatus;
      if (courierNotes.trim()) {
        merged.driver_message = courierNotes.trim();
      }
    }
    return merged;
  }

  function validateFields(): boolean {
    const missing: string[] = [];
    for (const f of schema.fields) {
      if (f.required && !(values[f.key] || "").trim()) {
        missing.push(f.label);
      }
    }
    setMissingFields(missing);
    if (missing.length > 0) {
      setError("Complete the highlighted fields below before continuing.");
      return false;
    }
    return true;
  }

  async function handleDirectPurchase(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStatusMsg("");

    const token = getStoredToken();
    if (!token) {
      router.push(
        `/register?next=${encodeURIComponent(`/products/${product.slug}`)}&intent=${encodeURIComponent(product.name)}`
      );
      return;
    }

    if (!validateFields()) return;

    setLoadingMode("direct");
    try {
      const res = await fetch(`${getApiUrl()}/orders/direct`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: product.id,
          quantity,
          intake_details: buildSubmissionPayload(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(
          data.message ||
            Object.values(data.errors || {}).flat().join(" ") ||
            "Could not create order."
        );
      }

      const orderNumber = data.data?.order_number;
      router.push(`/orders/${encodeURIComponent(orderNumber)}/payment`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Purchase failed.");
    } finally {
      setLoadingMode(null);
    }
  }

  async function handleAddToCart() {
    setError("");
    setStatusMsg("");

    const token = getStoredToken();
    if (!token) {
      router.push(
        `/register?next=${encodeURIComponent(`/products/${product.slug}`)}`
      );
      return;
    }

    if (!validateFields()) return;

    setLoadingMode("cart");
    try {
      const res = await fetch(`${getApiUrl()}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: product.id,
          quantity,
          intake_details: buildSubmissionPayload(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Could not add to cart.");
      }

      setStatusMsg("Details verified and saved to your Vault cart.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add to cart.");
    } finally {
      setLoadingMode(null);
    }
  }

  const outOfStock =
    product.stock !== null && product.stock !== undefined && product.stock <= 0;

  return (
    <form
      noValidate
      onSubmit={handleDirectPurchase}
      className="rounded-3xl border border-white/[0.08] bg-[#111114]/90 p-6 sm:p-8"
    >
      <h2 className="text-lg font-semibold text-white">
        {schema.profileTitle}
      </h2>
      <p className="mt-1 text-xs text-zinc-400">
        {isPhysical
          ? "Turn on live GPS location or fill in your courier delivery details below."
          : "Enter your exact platform and account details for instant digital fulfillment."}
      </p>

      {/* Live GPS Location & Courier ETA Map for Physical Hardware */}
      {isPhysical && (
        <div className="mt-5">
          <DeliveryLocationTracker
            productName={product.name}
            onLocationDetected={handleLocationDetected}
            onCourierNotesChange={setCourierNotes}
          />
        </div>
      )}

      {(error || missingFields.length > 0) && (
        <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="text-xs font-semibold text-rose-200">
                Action Required — Details Incomplete
              </p>
              <p className="mt-0.5 text-xs text-rose-200/80">{error}</p>
              {missingFields.length > 0 && (
                <ul className="mt-2 space-y-0.5">
                  {missingFields.map((label) => (
                    <li key={label} className="text-xs font-medium text-[#fb923c]">
                      • {label}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <p className="text-xs font-medium text-emerald-200">{statusMsg}</p>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {schema.fields.map((field) => {
          const isMissing = missingFields.includes(field.label);
          return (
            <div key={field.key}>
              <label
                htmlFor={`intake-${field.key}`}
                className={`mb-1.5 block text-xs font-medium ${
                  isMissing ? "text-[#fb923c]" : "text-zinc-300"
                }`}
              >
                {field.label} {field.required ? "*" : ""}
              </label>

              {field.type === "select" ? (
                <select
                  id={`intake-${field.key}`}
                  value={values[field.key] || ""}
                  onChange={(e) => {
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }));
                    setMissingFields((prev) =>
                      prev.filter((l) => l !== field.label)
                    );
                  }}
                  className={`w-full rounded-xl border bg-[#08080a] px-4 py-2.5 text-sm text-white outline-none transition ${
                    isMissing
                      ? "border-[#ea580c]"
                      : "border-white/10 focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                  }`}
                >
                  {field.options?.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0d0d11]">
                      {opt}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  id={`intake-${field.key}`}
                  rows={3}
                  value={values[field.key] || ""}
                  onChange={(e) => {
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }));
                    setMissingFields((prev) =>
                      prev.filter((l) => l !== field.label)
                    );
                  }}
                  placeholder={field.placeholder}
                  className={`w-full rounded-xl border bg-[#08080a] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none transition ${
                    isMissing
                      ? "border-[#ea580c]"
                      : "border-white/10 focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                  }`}
                />
              ) : (
                <input
                  id={`intake-${field.key}`}
                  type={field.type === "email" ? "email" : "text"}
                  value={values[field.key] || ""}
                  onChange={(e) => {
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }));
                    setMissingFields((prev) =>
                      prev.filter((l) => l !== field.label)
                    );
                  }}
                  placeholder={field.placeholder}
                  className={`w-full rounded-xl border bg-[#08080a] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none transition ${
                    isMissing
                      ? "border-[#ea580c]"
                      : "border-white/10 focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                  }`}
                />
              )}
            </div>
          );
        })}

        {/* Quantity Selector */}
        <div className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
          <span className="text-xs font-medium text-zinc-300">Quantity</span>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#08080a] text-zinc-300 hover:border-[#ea580c] hover:text-white"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center font-mono text-sm font-semibold text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#08080a] text-zinc-300 hover:border-[#ea580c] hover:text-white"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={outOfStock || loadingMode !== null}
          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#ea580c] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(234,88,12,0.35)] transition hover:bg-[#c2410c] disabled:opacity-50"
        >
          <Bitcoin className="h-4 w-4" />
          <span>
            {loadingMode === "direct"
              ? "Locking Order..."
              : `Proceed to Checkout · $${(Number(product.price) * quantity).toFixed(2)}`}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock || loadingMode !== null}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.05] px-5 py-3.5 text-sm font-medium text-zinc-200 transition hover:border-white/30 hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4 text-[#ea580c]" />
          <span>{loadingMode === "cart" ? "Saving..." : "Add to Cart"}</span>
        </button>
      </div>
    </form>
  );
}
