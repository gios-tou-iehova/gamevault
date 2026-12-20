"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  ExternalLink,
  Eye,
  LayoutDashboard,
  LifeBuoy,
  MessageSquare,
  Package,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Users,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { clearSession, getApiUrl, getStoredToken } from "@/lib/auth";

type AdminTab =
  | "overview"
  | "payments"
  | "users"
  | "orders"
  | "driver_messages"
  | "tickets"
  | "products";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  country?: string | null;
  city?: string | null;
  role: string;
  wallet_balance: string | number;
  email_verified_at?: string | null;
  created_at: string;
}

interface AdminOrder {
  id: number;
  order_number: string;
  total: string | number;
  currency: string;
  status: string;
  payment_status: string;
  created_at: string;
  user?: { id: number; name: string; email: string } | null;
  items?: Array<{
    id: number;
    product_name: string;
    quantity: number;
    product?: { image_url?: string | null } | null;
  }>;
}

interface AdminPayment {
  id: number;
  order_id: number;
  payment_method: string;
  status: string;
  amount: string | number;
  currency: string;
  btc_txid?: string | null;
  btc_wallet_address?: string | null;
  itunes_card_last4?: string | null;
  itunes_denomination?: string | number | null;
  provider?: string | null;
  proof_path?: string | null;
  review_note?: string | null;
  metadata?: {
    proof_files?: Array<{ label: string; type: string; path: string }>;
    stacked_cards?: Array<{ brand: string; last4: string; denomination: number }>;
    change_to_wallet?: number;
  } | null;
  created_at: string;
  order?: {
    order_number: string;
    user?: { name: string; email: string } | null;
  } | null;
}

interface AdminDriverMessage {
  id: number;
  order_id: number;
  user_id: number;
  sender_role: "user" | "admin";
  message: string;
  is_approved: boolean;
  created_at: string;
  user?: { name: string; email: string } | null;
  order?: { order_number: string; status: string; payment_status: string } | null;
}

interface AdminTicket {
  id: number;
  ticket_number: string;
  order_number?: string | null;
  category: string;
  subject: string;
  message: string;
  status: string;
  admin_reply?: string | null;
  created_at: string;
  user?: { name: string; email: string } | null;
}

interface AdminProduct {
  id: number;
  sku?: string | null;
  name: string;
  slug: string;
  category: string;
  product_type: string;
  platform?: string | null;
  price: string | number;
  currency: string;
  stock?: number | null;
  image_url?: string | null;
  is_active: boolean;
}

interface AdminPayload {
  stats: {
    total_users: number;
    total_orders: number;
    paid_revenue: number;
    pending_payments: number;
    unapproved_driver_messages: number;
    open_tickets: number;
    total_products: number;
  };
  users: AdminUser[];
  orders: AdminOrder[];
  payments: AdminPayment[];
  driver_messages: AdminDriverMessage[];
  tickets: AdminTicket[];
  products: AdminProduct[];
}

function Pill({ value }: { value: string }) {
  const v = value.toLowerCase();
  const ok = ["paid", "confirmed", "approved", "delivered", "resolved", "admin", "active"].some(
    (k) => v.includes(k)
  );
  const bad = ["rejected", "cancelled", "unpaid", "inactive"].some((k) =>
    v.includes(k)
  );
  const cls = ok
    ? "border-emerald-500/25 bg-emerald-500/15 text-emerald-300"
    : bad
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

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Credit user balance modal state
  const [creditTarget, setCreditTarget] = useState<AdminUser | null>(null);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditNote, setCreditNote] = useState("Admin Wallet Top-Up");

  // Driver reply drafts keyed by order_id
  const [driverReplyDrafts, setDriverReplyDrafts] = useState<Record<number, string>>({});

  // Ticket reply drafts keyed by ticket_id
  const [ticketReplyDrafts, setTicketReplyDrafts] = useState<Record<number, string>>({});

  // Product search
  const [productSearch, setProductSearch] = useState("");

  // Proof image preview modal
  const [previewProof, setPreviewProof] = useState<{
    label: string;
    url: string;
    isPdf: boolean;
  } | null>(null);

  async function openProofPreview(paymentId: number, index: number, label: string) {
    const token = getStoredToken();
    if (!token) return;
    try {
      const res = await fetch(
        `${getApiUrl()}/admin/payments/${paymentId}/files/${index}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Could not load proof file.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreviewProof({
        label,
        url,
        isPdf: blob.type.includes("pdf"),
      });
    } catch (err) {
      notify(false, err instanceof Error ? err.message : "Failed to load proof.");
    }
  }

  const notify = useCallback((ok: boolean, text: string) => {
    setToast({ ok, text });
    window.setTimeout(() => setToast(null), 4500);
  }, []);

  const loadAdmin = useCallback(
    async (silent = false) => {
      const token = getStoredToken();
      if (!token) {
        router.replace("/login?next=/admin");
        return;
      }

      if (silent) setRefreshing(true);
      else setLoading(true);
      setError("");

      try {
        const res = await fetch(`${getApiUrl()}/admin/overview`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (res.status === 401) {
          clearSession();
          router.replace("/login?next=/admin");
          return;
        }
        if (res.status === 403) {
          setError("Administrator access required. Please sign in with an admin account.");
          return;
        }

        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Could not load admin dashboard.");
        }
        setData(json.data as AdminPayload);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Admin load failed.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAdmin(false);
    });
    return () => {
      active = false;
    };
  }, [loadAdmin]);

  async function apiAction(
    key: string,
    path: string,
    method: "POST" | "PATCH",
    body?: Record<string, unknown>
  ) {
    const token = getStoredToken();
    if (!token) return;
    setBusyKey(key);
    try {
      const res = await fetch(`${getApiUrl()}${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Action failed.");
      }
      notify(true, json.message || "Action completed.");
      await loadAdmin(true);
    } catch (err) {
      notify(false, err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleCreditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!creditTarget) return;
    const amt = parseFloat(creditAmount);
    if (!amt || amt <= 0) {
      notify(false, "Enter a valid positive amount.");
      return;
    }
    await apiAction(
      `credit-${creditTarget.id}`,
      `/admin/users/${creditTarget.id}/credit`,
      "POST",
      { amount: amt, note: creditNote }
    );
    setCreditTarget(null);
    setCreditAmount("");
  }

  const navItems: Array<{
    key: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    {
      key: "payments",
      label: "Payments",
      icon: CreditCard,
      badge: data?.stats.pending_payments,
    },
    {
      key: "users",
      label: "Users & Balance",
      icon: Users,
      badge: data?.stats.total_users,
    },
    {
      key: "orders",
      label: "Orders",
      icon: Package,
      badge: data?.stats.total_orders,
    },
    {
      key: "driver_messages",
      label: "Driver Messages",
      icon: Truck,
      badge: data?.stats.unapproved_driver_messages,
    },
    {
      key: "tickets",
      label: "Support Tickets",
      icon: LifeBuoy,
      badge: data?.stats.open_tickets,
    },
    {
      key: "products",
      label: "Products",
      icon: ShoppingBag,
      badge: data?.stats.total_products,
    },
  ];

  const filteredProducts = (data?.products || []).filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.product_type.toLowerCase().includes(q)
    );
  });

  return (
    <div className="relative min-h-screen bg-[#08080a] text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#ea580c]/[0.09] blur-[140px]" />
      </div>

      <SiteHeader />

      <div className="relative z-10 mx-auto flex max-w-[1480px] flex-col gap-6 px-4 pt-24 pb-20 sm:px-6 lg:flex-row lg:px-8">
        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-[260px]">
          <div className="sticky top-24 rounded-3xl border border-white/[0.08] bg-[#111114]/95 p-4 backdrop-blur-xl">
            <div className="flex items-center gap-3 rounded-2xl border border-[#ea580c]/30 bg-[#ea580c]/10 p-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ea580c] text-white">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Admin Console</p>
                <p className="text-[11px] text-[#fdba74]">Full Control Access</p>
              </div>
            </div>

            <nav className="mt-4 grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      active
                        ? "bg-[#ea580c] text-white shadow-[0_6px_20px_rgba(234,88,12,0.35)]"
                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          active ? "bg-white/20 text-white" : "bg-white/[0.07] text-zinc-300"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-white/[0.07] pt-4">
              <Link
                href="/dashboard"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white"
              >
                Member Dashboard
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#fb923c]">
                GameVault Administration
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {navItems.find((n) => n.key === tab)?.label}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => void loadAdmin(true)}
              disabled={refreshing}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-[#141418] px-4 py-2 text-xs font-medium text-zinc-200 hover:border-[#ea580c]/50 hover:text-white"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#ea580c]" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>

          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-5 flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
                  toast.ok
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-200"
                }`}
              >
                <span>{toast.text}</span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="cursor-pointer opacity-70 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-[#111114]"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldAlert className="h-5 w-5 text-rose-400" />
                <span>{error}</span>
              </div>
              <Link
                href="/login?next=/admin"
                className="mt-4 inline-block rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white"
              >
                Sign In as Admin
              </Link>
            </div>
          ) : data ? (
            <>
              {/* ==================== OVERVIEW ==================== */}
              {tab === "overview" && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
                      <span className="flex items-center gap-2 text-xs text-zinc-400">
                        <DollarSign className="h-4 w-4 text-emerald-400" />
                        Approved Revenue
                      </span>
                      <p className="mt-3 text-3xl font-semibold tabular-nums text-emerald-300">
                        ${Number(data.stats.paid_revenue).toFixed(2)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab("payments")}
                      className="cursor-pointer rounded-2xl border border-white/[0.08] bg-[#111114] p-5 text-left transition hover:border-[#ea580c]/50"
                    >
                      <span className="flex items-center gap-2 text-xs text-zinc-400">
                        <Clock className="h-4 w-4 text-[#ea580c]" />
                        Pending Payments
                      </span>
                      <p className="mt-3 text-3xl font-semibold tabular-nums text-white">
                        {data.stats.pending_payments}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("users")}
                      className="cursor-pointer rounded-2xl border border-white/[0.08] bg-[#111114] p-5 text-left transition hover:border-[#ea580c]/50"
                    >
                      <span className="flex items-center gap-2 text-xs text-zinc-400">
                        <Users className="h-4 w-4 text-sky-400" />
                        Total Members
                      </span>
                      <p className="mt-3 text-3xl font-semibold tabular-nums text-white">
                        {data.stats.total_users}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("driver_messages")}
                      className="cursor-pointer rounded-2xl border border-white/[0.08] bg-[#111114] p-5 text-left transition hover:border-[#ea580c]/50"
                    >
                      <span className="flex items-center gap-2 text-xs text-zinc-400">
                        <Truck className="h-4 w-4 text-amber-400" />
                        Pending Driver Notes
                      </span>
                      <p className="mt-3 text-3xl font-semibold tabular-nums text-white">
                        {data.stats.unapproved_driver_messages}
                      </p>
                    </button>
                  </div>

                  {/* Quick Summary Panels */}
                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-white">
                          Latest Payment Submissions
                        </h2>
                        <button
                          type="button"
                          onClick={() => setTab("payments")}
                          className="cursor-pointer text-xs font-medium text-[#fb923c]"
                        >
                          Manage all
                        </button>
                      </div>
                      <div className="mt-4 space-y-3">
                        {data.payments.slice(0, 4).map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                          >
                            <div>
                              <p className="font-mono text-xs font-semibold text-white">
                                {p.order?.order_number || `#${p.order_id}`}
                              </p>
                              <p className="text-[11px] text-zinc-400">
                                {p.order?.user?.name} · {p.payment_method.toUpperCase()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-sm font-semibold text-white">
                                ${Number(p.amount).toFixed(2)}
                              </span>
                              <Pill value={p.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-white">
                          Members &amp; Balances
                        </h2>
                        <button
                          type="button"
                          onClick={() => setTab("users")}
                          className="cursor-pointer text-xs font-medium text-[#fb923c]"
                        >
                          Credit accounts
                        </button>
                      </div>
                      <div className="mt-4 space-y-3">
                        {data.users.slice(0, 4).map((u) => (
                          <div
                            key={u.id}
                            className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-white">
                                {u.name}
                              </p>
                              <p className="truncate text-[11px] text-zinc-400">
                                {u.email}
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-xs font-semibold text-emerald-300">
                                ${Number(u.wallet_balance || 0).toFixed(2)}
                              </span>
                              <button
                                type="button"
                                onClick={() => setCreditTarget(u)}
                                className="cursor-pointer rounded-lg bg-[#ea580c] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#c2410c]"
                              >
                                + Credit
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== PAYMENTS ==================== */}
              {tab === "payments" && (
                <div className="space-y-4">
                  {data.payments.length === 0 ? (
                    <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center text-sm text-zinc-400">
                      No payment submissions yet.
                    </div>
                  ) : (
                    data.payments.map((p) => {
                      const canReview = ["submitted", "under_review", "awaiting_confirmations"].includes(p.status);
                      const proofFiles =
                        p.metadata?.proof_files && p.metadata.proof_files.length > 0
                          ? p.metadata.proof_files
                          : p.proof_path
                            ? [{ label: "Uploaded Proof", type: "proof", path: p.proof_path }]
                            : [];
                      return (
                        <div
                          key={p.id}
                          className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-sm font-semibold text-[#fb923c]">
                                  {p.order?.order_number || `Order #${p.order_id}`}
                                </span>
                                <Pill value={p.status} />
                                <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] uppercase text-zinc-300">
                                  {p.payment_method}
                                </span>
                              </div>
                              <p className="text-xs text-zinc-400">
                                Member: <span className="text-white">{p.order?.user?.name}</span> (
                                {p.order?.user?.email})
                              </p>
                              {p.btc_txid && (() => {
                                const pm = (p.payment_method || "").toLowerCase();
                                const explorerUrl = pm.includes("sol")
                                  ? `https://solscan.io/tx/${p.btc_txid}`
                                  : pm.includes("bnb")
                                    ? `https://bscscan.com/tx/${p.btc_txid}`
                                    : pm.includes("eth") || pm.includes("usdt") || pm.includes("usdc")
                                      ? `https://etherscan.io/tx/${p.btc_txid}`
                                      : `https://mempool.space/tx/${p.btc_txid}`;
                                const explorerLabel = pm.includes("sol")
                                  ? "View on Solscan"
                                  : pm.includes("bnb")
                                    ? "View on BscScan"
                                    : pm.includes("eth") || pm.includes("usdt") || pm.includes("usdc")
                                      ? "View on Etherscan"
                                      : "View on Mempool";
                                return (
                                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                    <span className="font-mono text-[11px] text-zinc-300">
                                      TX Hash: {p.btc_txid}
                                    </span>
                                    <a
                                      href={explorerUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#ea580c]/40 bg-[#ea580c]/15 px-2 py-0.5 text-[10px] font-semibold text-[#fdba74] hover:bg-[#ea580c] hover:text-white"
                                    >
                                      <span>{explorerLabel}</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  </div>
                                );
                              })()}
                              {p.btc_wallet_address && (
                                <p className="font-mono text-[11px] text-zinc-400">
                                  Sender Wallet: {p.btc_wallet_address} ({p.provider || "BTC"})
                                </p>
                              )}
                              {p.itunes_card_last4 && (
                                <p className="font-mono text-[11px] text-zinc-300">
                                  Gift Card: {p.provider || "Gift Card"} •••• {p.itunes_card_last4}
                                  {p.itunes_denomination
                                    ? ` · Card Value: $${Number(p.itunes_denomination).toFixed(2)}`
                                    : ""}
                                  {p.metadata?.change_to_wallet && p.metadata.change_to_wallet > 0
                                    ? ` · Auto Wallet Change: +$${Number(p.metadata.change_to_wallet).toFixed(2)}`
                                    : ""}
                                </p>
                              )}
                              {proofFiles.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-2">
                                  {proofFiles.map((pf, idx) => (
                                    <button
                                      key={`${p.id}-pf-${idx}`}
                                      type="button"
                                      onClick={() => void openProofPreview(p.id, idx, pf.label)}
                                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-[#ea580c] hover:text-white"
                                    >
                                      <Eye className="h-3.5 w-3.5 text-[#ea580c]" />
                                      <span>{pf.label}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="mr-2 text-lg font-semibold tabular-nums text-white">
                                ${Number(p.amount).toFixed(2)}
                              </span>
                              {canReview && (
                                <>
                                  <button
                                    type="button"
                                    disabled={busyKey === `approve-${p.id}`}
                                    onClick={() =>
                                      void apiAction(
                                        `approve-${p.id}`,
                                        `/admin/payments/${p.id}/approve`,
                                        "POST",
                                        { review_note: "Approved by GameVault Admin" }
                                      )
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>Approve &amp; Dispatch</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyKey === `reject-${p.id}`}
                                    onClick={() =>
                                      void apiAction(
                                        `reject-${p.id}`,
                                        `/admin/payments/${p.id}/reject`,
                                        "POST",
                                        { review_note: "Verification failed — please resubmit clear proof." }
                                      )
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-600/20 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-600 hover:text-white disabled:opacity-50"
                                  >
                                    <XCircle className="h-3.5 w-3.5" />
                                    <span>Reject</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* ==================== USERS & BALANCE ==================== */}
              {tab === "users" && (
                <div className="space-y-3">
                  {data.users.map((u) => (
                    <div
                      key={u.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-white">
                            {u.name}
                          </span>
                          <Pill value={u.role || "customer"} />
                          <Pill value={u.email_verified_at ? "verified" : "unverified"} />
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">
                          {u.email}
                          {u.city ? ` · ${u.city}` : ""}
                          {u.country ? `, ${u.country}` : ""}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300">
                          <Wallet className="mr-1.5 inline h-3.5 w-3.5" />
                          ${Number(u.wallet_balance || 0).toFixed(2)}
                        </div>

                        <button
                          type="button"
                          onClick={() => setCreditTarget(u)}
                          className="cursor-pointer rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
                        >
                          Add Money
                        </button>

                        {!u.email_verified_at && (
                          <button
                            type="button"
                            onClick={() =>
                              void apiAction(
                                `verify-${u.id}`,
                                `/admin/users/${u.id}/role`,
                                "PATCH",
                                { verify_email: true }
                              )
                            }
                            className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
                          >
                            Verify Email
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ==================== ORDERS ==================== */}
              {tab === "orders" && (
                <div className="space-y-3">
                  {data.orders.map((o) => {
                    const thumb = o.items?.[0]?.product?.image_url;
                    return (
                      <div
                        key={o.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
                      >
                        <div className="flex items-center gap-4">
                          {thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={thumb}
                              alt={o.order_number}
                              className="h-14 w-20 shrink-0 rounded-xl border border-white/10 object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
                              <Package className="h-5 w-5 text-[#ea580c]" />
                            </div>
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-[#fb923c]">
                                {o.order_number}
                              </span>
                              <Pill value={o.payment_status} />
                            </div>
                            <p className="mt-1 text-sm font-semibold text-white">
                              {o.items?.[0]?.product_name || "Order"} · ${Number(o.total).toFixed(2)}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {o.user?.name} ({o.user?.email})
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              void apiAction(
                                `order-${o.id}`,
                                `/admin/orders/${o.id}/status`,
                                "PATCH",
                                { status: e.target.value }
                              )
                            }
                            className="rounded-xl border border-white/15 bg-[#08080a] px-3 py-2 text-xs font-medium text-white outline-none focus:border-[#ea580c]"
                          >
                            {["pending", "processing", "shipped", "delivered", "cancelled"].map(
                              (st) => (
                                <option key={st} value={st} className="bg-[#0d0d11]">
                                  Status: {st}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ==================== DRIVER MESSAGES ==================== */}
              {tab === "driver_messages" && (
                <div className="space-y-4">
                  {data.driver_messages.length === 0 ? (
                    <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center text-sm text-zinc-400">
                      No driver messages yet. When customers message their driver, they appear here for your approval and reply.
                    </div>
                  ) : (
                    data.driver_messages.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <MessageSquare className="h-4 w-4 text-[#ea580c]" />
                            <span className="font-mono text-xs font-semibold text-[#fb923c]">
                              {m.order?.order_number}
                            </span>
                            <Pill value={m.sender_role === "admin" ? "Driver Reply" : m.is_approved ? "Approved" : "Pending Approval"} />
                          </div>
                          <span className="text-[11px] text-zinc-500">
                            {m.user?.name} · {new Date(m.created_at).toLocaleString()}
                          </span>
                        </div>

                        <p className="mt-3 rounded-xl bg-white/[0.03] p-3.5 text-sm text-zinc-100">
                          {m.message}
                        </p>

                        {m.sender_role === "user" && (
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {!m.is_approved && (
                              <button
                                type="button"
                                disabled={busyKey === `dmsg-${m.id}`}
                                onClick={() =>
                                  void apiAction(
                                    `dmsg-${m.id}`,
                                    `/admin/driver-messages/${m.id}/approve`,
                                    "POST"
                                  )
                                }
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Approve Message</span>
                              </button>
                            )}

                            <input
                              type="text"
                              value={driverReplyDrafts[m.order_id] || ""}
                              onChange={(e) =>
                                setDriverReplyDrafts((prev) => ({
                                  ...prev,
                                  [m.order_id]: e.target.value,
                                }))
                              }
                              placeholder="Reply as Driver / Dispatch..."
                              className="min-w-[220px] flex-1 rounded-xl border border-white/10 bg-[#08080a] px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-[#ea580c]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const text = (driverReplyDrafts[m.order_id] || "").trim();
                                if (!text) return;
                                void apiAction(
                                  `dreply-${m.order_id}`,
                                  `/admin/driver-messages/reply`,
                                  "POST",
                                  { order_id: m.order_id, message: text }
                                );
                                setDriverReplyDrafts((prev) => ({
                                  ...prev,
                                  [m.order_id]: "",
                                }));
                              }}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Reply as Driver</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ==================== SUPPORT TICKETS ==================== */}
              {tab === "tickets" && (
                <div className="space-y-4">
                  {data.tickets.length === 0 ? (
                    <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center text-sm text-zinc-400">
                      No support tickets yet.
                    </div>
                  ) : (
                    data.tickets.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[#fb923c]">
                            {t.ticket_number} · {t.user?.name}
                          </span>
                          <Pill value={t.status} />
                        </div>
                        <p className="mt-2 text-sm font-semibold text-white">
                          {t.subject}
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">{t.message}</p>

                        {t.admin_reply && (
                          <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                            Reply: {t.admin_reply}
                          </div>
                        )}

                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            value={ticketReplyDrafts[t.id] || ""}
                            onChange={(e) =>
                              setTicketReplyDrafts((prev) => ({
                                ...prev,
                                [t.id]: e.target.value,
                              }))
                            }
                            placeholder="Write admin reply & resolve..."
                            className="flex-1 rounded-xl border border-white/10 bg-[#08080a] px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-[#ea580c]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const reply = (ticketReplyDrafts[t.id] || "").trim();
                              if (!reply) return;
                              void apiAction(
                                `ticket-${t.id}`,
                                `/admin/tickets/${t.id}/reply`,
                                "POST",
                                { admin_reply: reply, status: "resolved" }
                              );
                              setTicketReplyDrafts((prev) => ({ ...prev, [t.id]: "" }));
                            }}
                            className="cursor-pointer rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
                          >
                            Reply &amp; Resolve
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ==================== PRODUCTS ==================== */}
              {tab === "products" && (
                <div className="space-y-4">
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Filter products by name, category, or type..."
                    className="w-full max-w-md rounded-xl border border-white/10 bg-[#111114] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#ea580c]"
                  />

                  <div className="grid gap-3 md:grid-cols-2">
                    {filteredProducts.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {prod.image_url && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={prod.image_url}
                              alt={prod.name}
                              className="h-12 w-16 shrink-0 rounded-xl object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {prod.name}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {prod.product_type} · ${Number(prod.price).toFixed(2)} · Stock:{" "}
                              {prod.stock ?? "∞"}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            void apiAction(
                              `prod-${prod.id}`,
                              `/admin/products/${prod.id}`,
                              "PATCH",
                              { is_active: !prod.is_active }
                            )
                          }
                          className={`shrink-0 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold ${
                            prod.is_active
                              ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                              : "border border-rose-500/30 bg-rose-500/15 text-rose-300"
                          }`}
                        >
                          {prod.is_active ? "Active" : "Hidden"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </main>
      </div>

      {/* Add Money / Credit User Modal */}
      <AnimatePresence>
        {creditTarget && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCreditTarget(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleCreditSubmit}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#111114] p-6 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Credit {creditTarget.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setCreditTarget(null)}
                  className="cursor-pointer rounded-xl p-1.5 text-zinc-400 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Current Balance: ${Number(creditTarget.wallet_balance || 0).toFixed(2)} USD.
                The member will be notified in their dashboard and by email.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Amount to Add (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={creditAmount}
                    onChange={(e) => setCreditAmount(e.target.value)}
                    placeholder="250.00"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ea580c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Reference Note
                  </label>
                  <input
                    type="text"
                    value={creditNote}
                    onChange={(e) => setCreditNote(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ea580c]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busyKey !== null}
                  className="w-full cursor-pointer rounded-xl bg-[#ea580c] py-3 text-sm font-semibold text-white hover:bg-[#c2410c]"
                >
                  Add Money &amp; Notify User
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
      {/* Proof Image / Receipt Lightbox Modal */}
      <AnimatePresence>
        {previewProof && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                URL.revokeObjectURL(previewProof.url);
                setPreviewProof(null);
              }}
              className="fixed inset-0 bg-black/85 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative z-10 max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-[#111114] p-4 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between px-2">
                <span className="text-sm font-semibold text-white">
                  {previewProof.label}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(previewProof.url);
                    setPreviewProof(null);
                  }}
                  className="cursor-pointer rounded-xl p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {previewProof.isPdf ? (
                <iframe
                  src={previewProof.url}
                  title={previewProof.label}
                  className="h-[72vh] w-full rounded-2xl bg-white"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewProof.url}
                  alt={previewProof.label}
                  className="max-h-[75vh] w-full rounded-2xl bg-black/40 object-contain"
                />
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
