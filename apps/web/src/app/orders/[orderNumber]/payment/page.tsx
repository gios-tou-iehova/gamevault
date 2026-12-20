"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bitcoin,
  CheckCircle2,
  Copy,
  CreditCard,
  Package,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wallet,
} from "lucide-react";
import PaymentMethod3DShowcase from "@/components/PaymentMethod3DShowcase";
import DeliveryLocationTracker from "@/components/DeliveryLocationTracker";
import SiteHeader from "@/components/SiteHeader";

type OrderItem = {
  id: number;
  product_name: string;
  quantity: number;
  subtotal: string | number;
  intake_details?: Record<string, string> | null;
  product?: {
    image_url?: string | null;
    slug?: string | null;
    product_type?: string | null;
  } | null;
};

type Order = {
  order_number: string;
  total: string | number;
  currency: string;
  payment_status: string;
  status: string;
  items?: OrderItem[];
};

type CryptoWalletQuote = {
  symbol: "BTC" | "ETH" | "USDT" | "USDC" | "BNB" | "SOL";
  name: string;
  network: string;
  address: string;
  usd_rate: number;
  amount_usd: number;
  amount_crypto: string;
  required_sats?: number | null;
};

type DetectedGiftCard = {
  detected: boolean;
  brand_key: string;
  brand_label: string;
  confidence: string;
  reason: string;
};

const STANDARD_DENOMS = [25, 50, 100, 150, 200, 250, 500];

function recommendStandardDenom(total: number): number {
  const match = STANDARD_DENOMS.find((d) => d >= total);
  return match ?? Math.ceil(total / 50) * 50;
}

const WALLETS = [
  "Coinbase Wallet",
  "Binance / Trust Wallet",
  "MetaMask / Exodus",
  "Ledger / Trezor",
  "Cash App / Strike",
  "Phantom / OKX",
  "Other Bitcoin Wallet",
];

const HIDDEN_DETAIL_KEYS = new Set([
  "gps_lat",
  "gps_lng",
  "driver_status",
  "dispatch_hub",
  "distance_km",
  "estimated_eta",
]);

function PaymentPageInner() {
  const params = useParams();
  const router = useRouter();
  const orderNumber = params.orderNumber as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [cryptoWallets, setCryptoWallets] = useState<CryptoWalletQuote[]>([]);
  const [selectedCoin, setSelectedCoin] = useState<
    "BTC" | "ETH" | "USDT" | "USDC" | "BNB" | "SOL"
  >("BTC");
  const [method, setMethod] = useState<"btc" | "itunes">("btc");

  // BTC fields
  const [walletProvider, setWalletProvider] = useState(WALLETS[0]);
  const [senderAddress, setSenderAddress] = useState("");
  const [btcTxid, setBtcTxid] = useState("");
  const [btcProof, setBtcProof] = useState<File | null>(null);

  // Gift card fields
  const [itunesCode, setItunesCode] = useState("");
  const [detectedCard, setDetectedCard] = useState<DetectedGiftCard | null>(
    null
  );
  const [itunesDenom, setItunesDenom] = useState("");
  const [extraCards, setExtraCards] = useState<
    Array<{ code: string; denomination: string }>
  >([]);
  const [itunesRegion, setItunesRegion] = useState("US");
  const [receiptNumber, setReceiptNumber] = useState("");
  const [cardFrontProof, setCardFrontProof] = useState<File | null>(null);
  const [extraCardProofs, setExtraCardProofs] = useState<File[]>([]);
  const [receiptProof, setReceiptProof] = useState<File | null>(null);
  const [extraReceiptProofs, setExtraReceiptProofs] = useState<File[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [checks, setChecks] = useState<Record<string, unknown> | null>(null);

  const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

  useEffect(() => {
    async function loadOrderAndQuote() {
      const token = localStorage.getItem("gamevault_token");
      if (!token) {
        setError("Please sign in to complete payment.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `${API}/orders/${encodeURIComponent(orderNumber)}`,
          {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.message || "Could not load order.");
        }

        const loadedOrder: Order | null =
          result.data?.order ?? result.data ?? result.order ?? null;
        setOrder(loadedOrder);

        if (loadedOrder) {
          setItunesDenom(String(recommendStandardDenom(Number(loadedOrder.total))));
          const qRes = await fetch(
            `${API}/payments/crypto-quote?amount=${encodeURIComponent(String(loadedOrder.total))}`,
            {
              headers: {
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
            }
          );
          if (qRes.ok) {
            const qJson = await qRes.json();
            setCryptoWallets(qJson.data?.wallets ?? []);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load order.");
      } finally {
        setLoading(false);
      }
    }

    loadOrderAndQuote();
  }, [API, orderNumber]);

  const activeWallet =
    cryptoWallets.find((w) => w.symbol === selectedCoin) ?? cryptoWallets[0] ?? null;

  async function submitBtc(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setChecks(null);

    const token = localStorage.getItem("gamevault_token");
    if (!token) {
      router.push("/login");
      return;
    }

    const tx = btcTxid.trim();
    const sender = senderAddress.trim();

    if (selectedCoin === "BTC") {
      if (!/^[a-fA-F0-9]{64}$/.test(tx)) {
        setError("Bitcoin TXID must be an exact 64-character hexadecimal hash.");
        return;
      }
      if (
        !/^(bc1[a-zA-HJ-NP-Z0-9]{25,87}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(
          sender
        )
      ) {
        setError("Enter a valid Bitcoin sender address (bc1, 1, or 3).");
        return;
      }
    } else if (["ETH", "USDT", "USDC", "BNB"].includes(selectedCoin)) {
      if (!/^0x[a-fA-F0-9]{64}$/.test(tx)) {
        setError(`${selectedCoin} TX Hash must start with 0x followed by 64 hex characters.`);
        return;
      }
      if (!/^0x[a-fA-F0-9]{40}$/.test(sender)) {
        setError(`Enter a valid 0x ${selectedCoin} sender wallet address.`);
        return;
      }
    } else if (selectedCoin === "SOL") {
      if (!/^[1-9A-HJ-NP-Za-km-z]{64,100}$/.test(tx)) {
        setError("Enter a valid Solana transaction signature (64–100 Base58 characters).");
        return;
      }
      if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(sender)) {
        setError("Enter a valid Solana sender wallet address.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("coin_symbol", selectedCoin);
      fd.append("tx_hash", tx);
      fd.append("btc_txid", tx);
      fd.append("sender_wallet_address", sender);
      fd.append("wallet_provider", walletProvider);
      if (btcProof) fd.append("proof", btcProof);

      const res = await fetch(
        `${API}/orders/${encodeURIComponent(orderNumber)}/payments/crypto`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: fd,
        }
      );
      const data = await res.json().catch(() => ({}));
      if (data.checks) setChecks(data.checks);
      if (data.data?.checks) setChecks(data.data.checks);

      if (!res.ok || !data.success) {
        throw new Error(data.message || `${selectedCoin} verification failed.`);
      }

      setMessage(data.message);
      if (data.confirmed && order) {
        setOrder({ ...order, payment_status: "paid", status: "processing" });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `${selectedCoin} payment verification failed.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    const trimmed = itunesCode.trim();
    if (trimmed.length < 8) return;
    const token = localStorage.getItem("gamevault_token");
    if (!token) return;

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`${API}/payments/detect-gift-card`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ card_code: trimmed }),
        });
        if (res.ok) {
          const json = await res.json();
          setDetectedCard(json.data ?? null);
        }
      } catch {
        // ignore transient typing errors
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [API, itunesCode]);

  async function submitItunes(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setChecks(null);

    const token = localStorage.getItem("gamevault_token");
    if (!token) {
      router.push("/login");
      return;
    }

    if (detectedCard && !detectedCard.detected) {
      setError(detectedCard.reason);
      return;
    }

    if (!cardFrontProof || !receiptProof) {
      setError("Both card photo and store purchase receipt are required.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("card_code", itunesCode.trim());
      fd.append("card_denomination", itunesDenom);
      fd.append("card_region", itunesRegion);
      fd.append("purchase_receipt_number", receiptNumber.trim());
      if (extraCards.length > 0) {
        fd.append(
          "extra_cards",
          JSON.stringify(
            extraCards
              .filter((c) => c.code.trim().length >= 8 && Number(c.denomination) > 0)
              .map((c) => ({
                code: c.code.trim(),
                denomination: Number(c.denomination),
              }))
          )
        );
      }
      fd.append("card_front_proof", cardFrontProof);
      for (const f of extraCardProofs) {
        fd.append("extra_card_proofs[]", f);
      }
      fd.append("receipt_proof", receiptProof);
      for (const f of extraReceiptProofs) {
        fd.append("extra_receipt_proofs[]", f);
      }

      const res = await fetch(
        `${API}/orders/${encodeURIComponent(orderNumber)}/payments/gift-card`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: fd,
        }
      );
      const data = await res.json().catch(() => ({}));
      if (data.detection) setDetectedCard(data.detection);
      if (data.data?.checks) setChecks(data.data.checks);
      else if (data.checks) setChecks(data.checks);

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Strict gift card verification failed.");
      }

      setMessage(data.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gift card verification failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Extract saved GPS delivery coordinates if this is a physical hardware order
  const gpsItem = order?.items?.find(
    (it) => it.intake_details?.gps_lat && it.intake_details?.gps_lng
  );
  const savedLocation = gpsItem?.intake_details
    ? {
        lat: Number(gpsItem.intake_details.gps_lat),
        lng: Number(gpsItem.intake_details.gps_lng),
        hubName: gpsItem.intake_details.dispatch_hub,
        nearbyCity: gpsItem.intake_details.nearby_city,
        distanceKm: parseFloat(gpsItem.intake_details.distance_km || "0") || undefined,
        etaLabel: gpsItem.intake_details.estimated_eta,
        driverStatus: gpsItem.intake_details.driver_status,
        address: gpsItem.intake_details.shipping_address,
      }
    : null;

  return (
    <div className="relative min-h-screen bg-[#08080a] text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-[-10%] h-[500px] w-[500px] rounded-full bg-[#ea580c]/[0.09] blur-[140px]" />
      </div>

      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6">
        <Link
          href={`/orders/${encodeURIComponent(orderNumber)}`}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#ea580c]/50 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#ea580c]" />
          <span>Back to Order {orderNumber}</span>
        </Link>

        <div className="mt-6">
          <p className="text-xs font-medium text-[#fb923c]">
            Encrypted Settlement Gate
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Payment Verification
          </h1>
        </div>

        {loading ? (
          <div className="mt-8 h-64 animate-pulse rounded-3xl border border-white/[0.06] bg-[#111114]" />
        ) : order ? (
          <div className="mt-8 space-y-6">
            {/* Order Summary Card with Product Images */}
            <div className="rounded-3xl border border-white/[0.08] bg-[#111114]/95 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
                <div>
                  <span className="text-[11px] font-medium text-zinc-400">
                    Order Number
                  </span>
                  <p className="font-mono text-base font-semibold text-white">
                    {order.order_number}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-medium text-zinc-400">
                    Amount Due
                  </span>
                  <p className="text-2xl font-semibold tabular-nums text-[#fb923c]">
                    ${Number(order.total).toFixed(2)}{" "}
                    <span className="text-xs font-normal text-zinc-400">
                      {order.currency}
                    </span>
                  </p>
                </div>
              </div>

              {order.items?.map((item) => (
                <div
                  key={item.id}
                  className="mt-4 border-b border-white/[0.06] pb-4 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-4">
                    {item.product?.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.product.image_url}
                        alt={item.product_name}
                        className="h-16 w-24 shrink-0 rounded-xl border border-white/10 bg-black/40 object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                        <Package className="h-6 w-6 text-[#ea580c]" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.product_name}{" "}
                        <span className="text-zinc-400">× {item.quantity}</span>
                      </p>
                      <p className="text-xs text-zinc-400">
                        Subtotal: ${Number(item.subtotal).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {item.intake_details && (
                    <div className="mt-3 grid gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-xs sm:grid-cols-2">
                      {Object.entries(item.intake_details)
                        .filter(([k]) => !HIDDEN_DETAIL_KEYS.has(k))
                        .map(([k, v]) => (
                          <div key={k} className="truncate">
                            <span className="capitalize text-zinc-400">
                              {k.replace(/_/g, " ")}:
                            </span>{" "}
                            <span className="font-medium text-zinc-100">{v}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Live Saved Delivery Map & Courier ETA (for Physical Hardware Orders) */}
            {savedLocation && (
              <DeliveryLocationTracker readOnly savedLocation={savedLocation} />
            )}

            {/* Payment Method Switcher */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-1.5">
              <button
                type="button"
                onClick={() => {
                  setMethod("btc");
                  setError("");
                  setMessage("");
                }}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
                  method === "btc"
                    ? "bg-[#ea580c] text-white shadow-[0_6px_20px_rgba(234,88,12,0.35)]"
                    : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Bitcoin className="h-4 w-4" />
                <span>Crypto (BTC / ETH / USDT / USDC / BNB / SOL)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMethod("itunes");
                  setError("");
                  setMessage("");
                }}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
                  method === "itunes"
                    ? "bg-[#ea580c] text-white shadow-[0_6px_20px_rgba(234,88,12,0.35)]"
                    : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <CreditCard className="h-4 w-4" />
                <span>Gift Card (Auto-Detect)</span>
              </button>
            </div>

            {/* Static Accepted Gift Cards Showcase (Gift Card tab only — BTC floating animation removed) */}
            {method === "itunes" && (
              <PaymentMethod3DShowcase
                method={method}
                amountDisplay={`${order.currency} ${Number(order.total).toFixed(2)}`}
                detectedBrandKey={detectedCard?.brand_key}
                detectedBrandLabel={detectedCard?.brand_label}
              />
            )}

            {method === "btc" ? (
              <form
                onSubmit={submitBtc}
                className="space-y-5 rounded-3xl border border-white/[0.08] bg-[#111114] p-6"
              >
                {/* 6-Coin Selector */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Select Cryptocurrency *
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {(["BTC", "ETH", "USDT", "USDC", "BNB", "SOL"] as const).map(
                      (coin) => (
                        <button
                          key={coin}
                          type="button"
                          onClick={() => {
                            setSelectedCoin(coin);
                            setCopied(false);
                            setError("");
                          }}
                          className={`cursor-pointer rounded-xl border py-2.5 font-mono text-xs font-semibold transition ${
                            selectedCoin === coin
                              ? "border-[#ea580c] bg-[#ea580c] text-white shadow-[0_4px_14px_rgba(234,88,12,0.35)]"
                              : "border-white/10 bg-[#08080a] text-zinc-300 hover:border-[#ea580c]/50 hover:text-white"
                          }`}
                        >
                          {coin}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {activeWallet && (
                  <div className="rounded-2xl border border-[#ea580c]/30 bg-[#ea580c]/[0.08] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#fb923c]">
                        {activeWallet.name} · {activeWallet.network}
                      </p>
                      <span className="font-mono text-[11px] text-zinc-300">
                        1 {activeWallet.symbol} = ${activeWallet.usd_rate.toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-lg font-semibold text-white">
                      Send {activeWallet.amount_crypto} {activeWallet.symbol}
                      {activeWallet.required_sats
                        ? ` (${activeWallet.required_sats.toLocaleString()} sats)`
                        : ""}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#08080a] px-3.5 py-2.5">
                      <code className="break-all font-mono text-xs text-zinc-100">
                        {activeWallet.address}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(activeWallet.address);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 1800);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#ea580c] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#c2410c]"
                      >
                        <Copy className="h-3 w-3" />
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Wallet Used *
                    </label>
                    <select
                      value={walletProvider}
                      onChange={(e) => setWalletProvider(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ea580c]"
                    >
                      {WALLETS.map((w) => (
                        <option key={w} value={w} className="bg-[#0d0d11]">
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Your Sender {selectedCoin} Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={senderAddress}
                      onChange={(e) => setSenderAddress(e.target.value)}
                      placeholder={
                        selectedCoin === "BTC"
                          ? "bc1q... / 1... / 3..."
                          : selectedCoin === "SOL"
                            ? "Solana wallet address"
                            : "0x..."
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 font-mono text-xs text-white placeholder:text-zinc-600 outline-none focus:border-[#ea580c]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    {selectedCoin} Transaction Hash / Signature *
                  </label>
                  <input
                    type="text"
                    required
                    value={btcTxid}
                    onChange={(e) => setBtcTxid(e.target.value)}
                    placeholder={
                      selectedCoin === "BTC"
                        ? "Paste 64-character Bitcoin TXID"
                        : selectedCoin === "SOL"
                          ? "Paste Solana transaction signature"
                          : "Paste 0x transaction hash"
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 font-mono text-xs text-white placeholder:text-zinc-600 outline-none focus:border-[#ea580c]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Transaction Screenshot (Optional)
                  </label>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) => setBtcProof(e.target.files?.[0] || null)}
                    className="w-full rounded-xl border border-white/10 bg-[#08080a] px-3.5 py-2 text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-[#ea580c] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#ea580c] py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(234,88,12,0.35)] transition hover:bg-[#c2410c] disabled:opacity-55"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {submitting
                      ? `Submitting ${selectedCoin} Payment...`
                      : `Verify & Submit ${selectedCoin} Payment`}
                  </span>
                </button>
              </form>
            ) : (
              <form
                onSubmit={submitItunes}
                className="space-y-5 rounded-3xl border border-white/[0.08] bg-[#111114] p-6"
              >
                {/* Standard Retail Gift Card Denomination Picker + Live Change Calculator */}
                {(() => {
                  const primaryVal = Number(itunesDenom) || 0;
                  const extraVal = extraCards.reduce(
                    (sum, c) => sum + (Number(c.denomination) || 0),
                    0
                  );
                  const combinedVal = primaryVal + extraVal;
                  const orderTotal = Number(order.total) || 0;
                  const diff = Math.round((combinedVal - orderTotal) * 100) / 100;

                  return (
                    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#08080a] p-4">
                      <div>
                        <p className="text-xs font-semibold text-white">
                          Choose Standard Retail Gift Card Value (USD)
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-400">
                          Retail cards come in fixed amounts ($25, $50, $100, $250, $500). Any extra balance above your bill is automatically credited to your GameVault Wallet.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {STANDARD_DENOMS.map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setItunesDenom(String(d))}
                              className={`cursor-pointer rounded-xl border px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                                Number(itunesDenom) === d
                                  ? "border-[#ea580c] bg-[#ea580c] text-white"
                                  : "border-white/10 bg-[#111114] text-zinc-300 hover:border-[#ea580c]/50 hover:text-white"
                              }`}
                            >
                              ${d}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid gap-2.5 border-t border-white/[0.07] pt-3 sm:grid-cols-3">
                        <div className="rounded-xl bg-white/[0.03] p-3">
                          <span className="text-[11px] text-zinc-400">Order Bill</span>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-white">
                            ${orderTotal.toFixed(2)}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white/[0.03] p-3">
                          <span className="text-[11px] text-zinc-400">
                            Total Card Value ({1 + extraCards.length} card
                            {extraCards.length > 0 ? "s" : ""})
                          </span>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#fb923c]">
                            ${combinedVal.toFixed(2)}
                          </p>
                        </div>
                        <div
                          className={`rounded-xl border p-3 ${
                            diff >= 0
                              ? "border-emerald-500/30 bg-emerald-500/10"
                              : "border-amber-500/30 bg-amber-500/10"
                          }`}
                        >
                          <span className="flex items-center gap-1 text-[11px] text-zinc-300">
                            <Wallet className="h-3 w-3 text-emerald-400" />
                            {diff >= 0 ? "Wallet Change Credit" : "Remaining Needed"}
                          </span>
                          <p
                            className={`mt-0.5 font-mono text-sm font-semibold ${
                              diff >= 0 ? "text-emerald-300" : "text-amber-300"
                            }`}
                          >
                            {diff >= 0
                              ? `+$${diff.toFixed(2)} to Wallet`
                              : `-$${Math.abs(diff).toFixed(2)} (Add Card)`}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Region *
                    </label>
                    <select
                      value={itunesRegion}
                      onChange={(e) => setItunesRegion(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ea580c]"
                    >
                      {["US", "UK", "CA", "EU", "AU"].map((r) => (
                        <option key={r} value={r} className="bg-[#0d0d11]">
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Card #1 Value (USD) *
                    </label>
                    <input
                      type="number"
                      step="1"
                      required
                      value={itunesDenom}
                      onChange={(e) => setItunesDenom(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 font-mono text-sm text-white outline-none focus:border-[#ea580c]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Receipt # *
                    </label>
                    <input
                      type="text"
                      required
                      value={receiptNumber}
                      onChange={(e) => setReceiptNumber(e.target.value)}
                      placeholder="REC-994821"
                      className="w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 font-mono text-sm text-white placeholder:text-zinc-600 outline-none focus:border-[#ea580c]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Gift Card #1 Code (Apple / Amazon / Steam / PSN / Xbox / Google Play) *
                  </label>
                  <input
                    type="text"
                    required
                    value={itunesCode}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItunesCode(val);
                      if (val.trim().length < 8) setDetectedCard(null);
                    }}
                    placeholder="Paste gift card code — brand auto-detects"
                    className="w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 font-mono text-sm uppercase tracking-widest text-white placeholder:text-zinc-600 outline-none focus:border-[#ea580c]"
                  />
                  {detectedCard && (
                    <div
                      className={`mt-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                        detectedCard.detected
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                          : "border-rose-500/30 bg-rose-500/10 text-rose-200"
                      }`}
                    >
                      {detectedCard.detected
                        ? `Detected: ${detectedCard.brand_label} (${detectedCard.confidence} confidence) — ${detectedCard.reason}`
                        : `Not detected: ${detectedCard.reason}`}
                    </div>
                  )}
                </div>

                {/* Multi-Card Stacking Section */}
                <div className="space-y-3">
                  {extraCards.map((card, idx) => (
                    <div
                      key={idx}
                      className="grid gap-3 rounded-2xl border border-white/10 bg-[#08080a] p-3.5 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-7">
                        <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                          Gift Card #{idx + 2} Code
                        </label>
                        <input
                          type="text"
                          value={card.code}
                          onChange={(e) =>
                            setExtraCards((prev) =>
                              prev.map((c, i) =>
                                i === idx ? { ...c, code: e.target.value } : c
                              )
                            )
                          }
                          placeholder="Paste additional gift card code"
                          className="w-full rounded-xl border border-white/10 bg-[#111114] px-3.5 py-2 font-mono text-xs uppercase text-white placeholder:text-zinc-600 outline-none focus:border-[#ea580c]"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                          Value (USD)
                        </label>
                        <select
                          value={card.denomination}
                          onChange={(e) =>
                            setExtraCards((prev) =>
                              prev.map((c, i) =>
                                i === idx
                                  ? { ...c, denomination: e.target.value }
                                  : c
                              )
                            )
                          }
                          className="w-full rounded-xl border border-white/10 bg-[#111114] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#ea580c]"
                        >
                          {STANDARD_DENOMS.map((d) => (
                            <option key={d} value={d} className="bg-[#0d0d11]">
                              ${d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() =>
                            setExtraCards((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 text-zinc-400 hover:border-rose-500/40 hover:text-rose-400"
                          aria-label="Remove gift card"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setExtraCards((prev) => [
                        ...prev,
                        { code: "", denomination: "50" },
                      ])
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#ea580c]/60 hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#ea580c]" />
                    <span>Combine Another Gift Card ($25 / $50 / $100...)</span>
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Card Photo(s) — Select 1 or Multiple *
                    </label>
                    <input
                      type="file"
                      required
                      multiple
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => {
                        const list = Array.from(e.target.files || []);
                        setCardFrontProof(list[0] || null);
                        setExtraCardProofs(list.slice(1));
                      }}
                      className="w-full rounded-xl border border-white/10 bg-[#08080a] px-3.5 py-2 text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-[#ea580c] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                    />
                    {cardFrontProof && (
                      <p className="mt-1 text-[11px] text-emerald-300">
                        {1 + extraCardProofs.length} card photo(s) selected
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Purchase Receipt(s) — Select 1 or Multiple *
                    </label>
                    <input
                      type="file"
                      required
                      multiple
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => {
                        const list = Array.from(e.target.files || []);
                        setReceiptProof(list[0] || null);
                        setExtraReceiptProofs(list.slice(1));
                      }}
                      className="w-full rounded-xl border border-white/10 bg-[#08080a] px-3.5 py-2 text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-[#ea580c] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                    />
                    {receiptProof && (
                      <p className="mt-1 text-[11px] text-emerald-300">
                        {1 + extraReceiptProofs.length} receipt file(s) selected
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#ea580c] py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(234,88,12,0.35)] transition hover:bg-[#c2410c] disabled:opacity-55"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Scanning Receipt & Card..."
                      : "Submit Gift Card for Verification"}
                  </span>
                </button>
              </form>
            )}

            {/* Verification Feedback */}
            {error && (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <span>{message}</span>
              </div>
            )}

            {checks && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
                <p className="text-xs font-semibold text-[#fb923c]">
                  Verification Diagnostics
                </p>
                <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                  {Object.entries(checks).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2"
                    >
                      <span className="capitalize text-zinc-400">
                        {k.replace(/_/g, " ")}
                      </span>
                      <span className="font-mono text-zinc-100">
                        {typeof v === "object" ? JSON.stringify(v) : String(v)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-rose-500/25 bg-rose-500/10 p-6 text-sm text-rose-200">
            {error || "Order not found."}
          </div>
        )}
      </main>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#08080a] p-12 text-center text-sm text-zinc-400">
          Loading settlement gate...
        </div>
      }
    >
      <PaymentPageInner />
    </Suspense>
  );
}
