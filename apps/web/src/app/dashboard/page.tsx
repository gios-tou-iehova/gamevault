"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  CreditCard,
  Gamepad2,
  Heart,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  User,
  Wallet,
  X,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import {
  clearSession,
  getApiUrl,
  getStoredToken,
  isDashboardUnlocked,
  logoutMember,
  saveSession,
  setDashboardUnlocked,
} from "@/lib/auth";
import CredentialGateModal, {
  type CredentialGateMode,
} from "@/components/CredentialGateModal";

type SectionKey =
  | "overview"
  | "orders"
  | "vault"
  | "driver"
  | "payments"
  | "notifications"
  | "wishlist"
  | "profile"
  | "support";

interface DriverMessageRecord {
  id: number;
  order_id: number;
  sender_role: "user" | "admin";
  message: string;
  is_approved: boolean;
  created_at: string;
  order?: {
    order_number: string;
    status: string;
    payment_status: string;
  } | null;
}

interface DashboardUser {
  id: number;
  name: string;
  email: string;
  country?: string | null;
  city?: string | null;
  role: string;
  wallet_balance?: number;
  email_verified_at?: string | null;
  created_at?: string | null;
}

interface DashboardStats {
  total_orders: number;
  total_spent: number;
  wallet_balance?: number;
  pending_payments: number;
  digital_items: number;
  wishlist_count: number;
  open_tickets: number;
  unread_notifications: number;
}

interface OrderRecord {
  id: number;
  order_number: string;
  total: string | number;
  currency: string;
  status: string;
  payment_status: string;
  created_at: string;
  items?: Array<{
    id: number;
    product_name: string;
    quantity: number;
    subtotal: string | number;
    product?: {
      image_url?: string | null;
      slug?: string | null;
    } | null;
  }>;
}

interface DigitalVaultItem {
  id: number;
  order_number: string;
  order_status: string;
  payment_status: string;
  product_name: string;
  product_slug?: string | null;
  product_image?: string | null;
  platform: string;
  quantity: number;
  subtotal: number;
  fulfillment_status: string;
  has_key: boolean;
  masked_key?: string | null;
  created_at?: string | null;
}

interface PaymentRecord {
  id: number;
  order_id: number;
  payment_method: string;
  status: string;
  amount: string | number;
  currency: string;
  provider?: string | null;
  btc_txid?: string | null;
  btc_confirmations?: number | null;
  itunes_card_last4?: string | null;
  itunes_region?: string | null;
  customer_reference?: string | null;
  submitted_at?: string | null;
  confirmed_at?: string | null;
  created_at: string;
  order?: {
    order_number: string;
    status: string;
    payment_status: string;
  };
}

interface NotificationRecord {
  id: number;
  type: string;
  title: string;
  message: string;
  read_at?: string | null;
  created_at: string;
}

interface ProductSummary {
  id: number;
  name: string;
  slug: string;
  price: string | number;
  currency: string;
  product_type: string;
  category: string;
  image_url?: string | null;
}

interface WishlistRecord {
  id: number;
  product_id: number;
  product: ProductSummary;
}

interface SupportTicketRecord {
  id: number;
  ticket_number: string;
  order_number?: string | null;
  category: string;
  subject: string;
  message: string;
  status: string;
  admin_reply?: string | null;
  created_at: string;
}

interface DashboardPayload {
  user: DashboardUser;
  stats: DashboardStats;
  orders: OrderRecord[];
  digital_vault: DigitalVaultItem[];
  payments: PaymentRecord[];
  notifications: NotificationRecord[];
  wishlist: WishlistRecord[];
  tickets: SupportTicketRecord[];
  driver_messages?: DriverMessageRecord[];
  suggested_products: ProductSummary[];
}

function getInitials(name?: string | null): string {
  if (!name) return "GV";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function StatusPill({ value }: { value: string }) {
  const v = value.toLowerCase();
  const isGreen = ["paid", "completed", "delivered", "confirmed", "approved", "verified", "resolved"].some(
    (k) => v.includes(k)
  );
  const isRed = ["failed", "rejected", "cancelled", "unpaid"].some((k) =>
    v.includes(k)
  );
  const classes = isGreen
    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
    : isRed
      ? "bg-rose-500/15 text-rose-300 border-rose-500/25"
      : "bg-amber-500/15 text-amber-300 border-amber-500/25";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${classes}`}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}

export default function UserDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SectionKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [gateMode, setGateMode] = useState<CredentialGateMode | null>(null);

  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Profile form
  const [profileName, setProfileName] = useState("");
  const [profileCountry, setProfileCountry] = useState("");
  const [profileCity, setProfileCity] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [resendingVerify, setResendingVerify] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Support ticket form
  const [ticketOrder, setTicketOrder] = useState("");
  const [ticketCategory, setTicketCategory] = useState("order");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // Key reveal state
  const [revealedKeys, setRevealedKeys] = useState<Record<number, string>>({});
  const [revealingId, setRevealingId] = useState<number | null>(null);

  // Driver chat form state
  const [driverOrderId, setDriverOrderId] = useState<string>("");
  const [driverText, setDriverText] = useState("");
  const [sendingDriverMsg, setSendingDriverMsg] = useState(false);

  // Dismissed credit popup IDs in this session
  const [dismissedCreditIds, setDismissedCreditIds] = useState<number[]>([]);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  }, []);

  const loadDashboard = useCallback(
    async (silent = false) => {
      const token = getStoredToken();
      if (!token) {
        router.replace("/login?next=/dashboard");
        return;
      }

      if (silent) setRefreshing(true);
      else setLoading(true);
      setError("");

      try {
        const res = await fetch(`${getApiUrl()}/dashboard`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (res.status === 401) {
          clearSession();
          router.replace("/login?next=/dashboard");
          return;
        }

        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Could not load your dashboard.");
        }

        const payload = json.data as DashboardPayload;
        if (payload.user?.role === "admin") {
          router.replace("/admin");
          return;
        }
        setData(payload);
        setProfileName(payload.user.name || "");
        setProfileCountry(payload.user.country || "");
        setProfileCity(payload.user.city || "");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard."
        );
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
      if (!active) return;
      if (!getStoredToken()) {
        router.replace("/login?next=/dashboard");
        return;
      }
      if (isDashboardUnlocked()) {
        setUnlocked(true);
        void loadDashboard(false);
      } else {
        setLoading(false);
        setGateMode("dashboard");
      }
    });
    return () => {
      active = false;
    };
  }, [loadDashboard, router]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;
    setSavingProfile(true);
    try {
      const res = await fetch(`${getApiUrl()}/dashboard/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileName.trim(),
          country: profileCountry.trim(),
          city: profileCity.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Could not update profile.");
      }
      if (json.user) {
        saveSession(token, json.user);
      }
      showToast("ok", "Profile updated successfully.");
      void loadDashboard(true);
    } catch (err) {
      showToast(
        "err",
        err instanceof Error ? err.message : "Profile update failed."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("err", "New passwords do not match.");
      return;
    }
    const token = getStoredToken();
    if (!token) return;
    setSavingPassword(true);
    try {
      const res = await fetch(`${getApiUrl()}/dashboard/password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          password: newPassword,
          password_confirmation: confirmPassword,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Password change failed.");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("ok", "Password changed successfully.");
      void loadDashboard(true);
    } catch (err) {
      showToast(
        "err",
        err instanceof Error ? err.message : "Password change failed."
      );
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleResendVerification() {
    if (!data?.user.email) return;
    setResendingVerify(true);
    try {
      const res = await fetch(`${getApiUrl()}/resend-verification`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: data.user.email }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Could not resend verification email.");
      }
      showToast("ok", "Verification email dispatched to your inbox.");
    } catch (err) {
      showToast(
        "err",
        err instanceof Error ? err.message : "Could not resend email."
      );
    } finally {
      setResendingVerify(false);
    }
  }

  async function handleMarkRead(id: number) {
    const token = getStoredToken();
    if (!token) return;
    try {
      await fetch(`${getApiUrl()}/dashboard/notifications/${id}/read`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      void loadDashboard(true);
    } catch {
      // ignore
    }
  }

  async function handleMarkAllRead() {
    const token = getStoredToken();
    if (!token) return;
    try {
      await fetch(`${getApiUrl()}/dashboard/notifications/read-all`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      showToast("ok", "All notifications marked as read.");
      void loadDashboard(true);
    } catch {
      // ignore
    }
  }

  async function handleAddWishlist(productId: number) {
    const token = getStoredToken();
    if (!token) return;
    try {
      const res = await fetch(`${getApiUrl()}/dashboard/wishlist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ product_id: productId }),
      });
      if (!res.ok) throw new Error("Could not save item.");
      showToast("ok", "Added to your wishlist.");
      void loadDashboard(true);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Save failed.");
    }
  }

  async function handleRemoveWishlist(productId: number) {
    const token = getStoredToken();
    if (!token) return;
    try {
      await fetch(`${getApiUrl()}/dashboard/wishlist/${productId}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      showToast("ok", "Removed from wishlist.");
      void loadDashboard(true);
    } catch {
      // ignore
    }
  }

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;
    setSubmittingTicket(true);
    try {
      const res = await fetch(`${getApiUrl()}/dashboard/support`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_number: ticketOrder || null,
          category: ticketCategory,
          subject: ticketSubject.trim(),
          message: ticketMessage.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        const firstErr = json.errors
          ? Object.values(json.errors).flat().join(" ")
          : "";
        throw new Error(firstErr || json.message || "Could not submit ticket.");
      }
      setTicketOrder("");
      setTicketSubject("");
      setTicketMessage("");
      showToast("ok", json.message || "Support ticket opened.");
      void loadDashboard(true);
    } catch (err) {
      showToast(
        "err",
        err instanceof Error ? err.message : "Could not open ticket."
      );
    } finally {
      setSubmittingTicket(false);
    }
  }

  async function handleRevealKey(item: DigitalVaultItem) {
    const token = getStoredToken();
    if (!token) return;
    setRevealingId(item.id);
    try {
      const res = await fetch(
        `${getApiUrl()}/orders/${encodeURIComponent(item.order_number)}/items/${item.id}/reveal`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.key) {
        throw new Error(
          json.message || "Key is not yet assigned or awaiting payment approval."
        );
      }
      setRevealedKeys((prev) => ({ ...prev, [item.id]: json.key }));
      showToast("ok", "Vault key decrypted and revealed.");
    } catch (err) {
      showToast(
        "err",
        err instanceof Error ? err.message : "Could not reveal key."
      );
    } finally {
      setRevealingId(null);
    }
  }

  async function handleSendDriverMessage(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    const orderId = Number(driverOrderId || data?.orders[0]?.id || 0);
    if (!token || !orderId || !driverText.trim()) return;
    setSendingDriverMsg(true);
    try {
      const res = await fetch(`${getApiUrl()}/dashboard/driver-messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_id: orderId,
          message: driverText.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Could not send message to driver.");
      }
      setDriverText("");
      showToast("ok", "Message sent to dispatch for driver approval.");
      void loadDashboard(true);
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSendingDriverMsg(false);
    }
  }

  function handleSignOut() {
    setSidebarOpen(false);
    setGateMode("logout");
  }

  async function handleGateVerified(mode: CredentialGateMode) {
    setGateMode(null);
    if (mode === "dashboard") {
      setDashboardUnlocked(true);
      setUnlocked(true);
      void loadDashboard(false);
      return;
    }
    if (mode === "logout") {
      await logoutMember();
      router.push("/");
    }
  }

  const navItems: Array<{
    key: SectionKey;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    {
      key: "orders",
      label: "Orders",
      icon: Package,
      badge: data?.stats.total_orders,
    },
    {
      key: "vault",
      label: "Digital Vault",
      icon: KeyRound,
      badge: data?.stats.digital_items,
    },
    {
      key: "driver",
      label: "Driver Chat",
      icon: Truck,
      badge: data?.driver_messages?.length,
    },
    {
      key: "payments",
      label: "Payments",
      icon: CreditCard,
      badge: data?.payments.length,
    },
    {
      key: "notifications",
      label: "Inbox",
      icon: Bell,
      badge: data?.stats.unread_notifications,
    },
    {
      key: "wishlist",
      label: "Saved",
      icon: Heart,
      badge: data?.stats.wishlist_count,
    },
    { key: "profile", label: "Account", icon: User },
    {
      key: "support",
      label: "Support",
      icon: LifeBuoy,
      badge: data?.stats.open_tickets,
    },
  ];

  const memberCode = data?.user.id
    ? `GV-${String(data.user.id).padStart(5, "0")}`
    : "GV-MEMBER";

  const firstName = data?.user.name?.trim().split(/\s+/)[0] || "Player";

  const savedProductIds = new Set(
    (data?.wishlist || []).map((w) => w.product_id)
  );

  const activeCreditPopup =
    unlocked && data
      ? data.notifications.find(
          (n) =>
            n.type === "balance_credited" &&
            !n.read_at &&
            !dismissedCreditIds.includes(n.id)
        ) || null
      : null;

  const pageMeta: Record<SectionKey, { title: string; subtitle: string }> = {
    overview: {
      title: `Welcome back, ${firstName}`,
      subtitle: "Your GameVault command center — orders, keys, and gear in one place.",
    },
    orders: {
      title: "Orders",
      subtitle: "Track every digital drop and hardware shipment.",
    },
    vault: {
      title: "Digital Vault",
      subtitle: "Access and decrypt your verified game keys and subscriptions.",
    },
    driver: {
      title: "Message Your Driver",
      subtitle: "Send delivery instructions to your courier — approved by GameVault dispatch.",
    },
    payments: {
      title: "Payments",
      subtitle: "Bitcoin on-chain verifications and Gift Card submissions.",
    },
    notifications: {
      title: "Inbox",
      subtitle: "Order approvals, dispatch updates, and account alerts.",
    },
    wishlist: {
      title: "Saved Items",
      subtitle: "Your curated list of games and hardware.",
    },
    profile: {
      title: "Account & Security",
      subtitle: "Manage your profile details, verification, and password.",
    },
    support: {
      title: "Support Desk",
      subtitle: "Direct assistance for orders, payments, and key activation.",
    },
  };

  return (
    <div className="relative min-h-screen bg-[#08080a] text-zinc-100 selection:bg-[#ea580c] selection:text-white">
      {/* Subtle Awwwards Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#ea580c]/[0.09] blur-[140px]" />
        <div className="absolute bottom-[-20%] left-[-5%] h-[420px] w-[420px] rounded-full bg-orange-500/[0.05] blur-[130px]" />
      </div>

      <SiteHeader />

      {/* Mobile Bar */}
      <div className="sticky top-[68px] z-30 flex items-center justify-between border-b border-white/[0.07] bg-[#0d0d10]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200"
        >
          <Menu className="h-4 w-4 text-[#ea580c]" />
          <span>Menu</span>
        </button>
        <span className="text-xs font-medium text-zinc-400">
          {pageMeta[activeTab].title}
        </span>
        <button
          type="button"
          onClick={() => void loadDashboard(true)}
          disabled={refreshing}
          className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-zinc-300"
          aria-label="Refresh dashboard"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#ea580c]" : ""}`}
          />
        </button>
      </div>

      {/* Main Shell */}
      <div className="relative z-10 mx-auto flex max-w-[1440px] gap-6 px-4 pt-24 pb-16 sm:px-6 lg:px-8">
        {/* Desktop Floating Sidebar */}
        <aside className="hidden w-[264px] shrink-0 lg:block">
          <div className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#111114]/90 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <div>
              {/* Compact Member Identity Card */}
              <div className="rounded-2xl border border-white/[0.07] bg-gradient-to-br from-white/[0.05] to-transparent p-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ea580c] to-[#fb923c] text-sm font-bold text-white shadow-[0_6px_20px_rgba(234,88,12,0.35)]">
                    {getInitials(data?.user.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {data?.user.name || "Member"}
                    </p>
                    <p className="truncate text-[11px] text-zinc-400">
                      {data?.user.email || ""}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px]">
                  <span className="font-mono text-zinc-400">{memberCode}</span>
                  {data?.user.email_verified_at ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                      <ShieldCheck className="h-3 w-3" />
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                      <Clock className="h-3 w-3" />
                      Unverified
                    </span>
                  )}
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveTab(item.key)}
                      className={`group flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-[#ea580c] text-white shadow-[0_8px_24px_rgba(234,88,12,0.32)]"
                          : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`h-4 w-4 transition-colors ${
                            active
                              ? "text-white"
                              : "text-zinc-500 group-hover:text-[#ea580c]"
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badge === "number" && item.badge > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-white/[0.06] text-zinc-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 space-y-2 border-t border-white/[0.07] pt-4">
              <Link
                href="/products"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#ea580c]/50 hover:bg-[#ea580c]/10 hover:text-white"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#ea580c]" />
                <span>Explore Store</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-600/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-600 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 bg-black/75 backdrop-blur-xs"
              />
              <motion.aside
                initial={{ x: -290 }}
                animate={{ x: 0 }}
                exit={{ x: -290 }}
                transition={{ type: "spring", stiffness: 340, damping: 30 }}
                className="relative z-10 flex h-full w-[280px] flex-col justify-between border-r border-white/10 bg-[#111114] p-5"
              >
                <div>
                  <div className="flex items-center justify-between pb-4">
                    <span className="text-sm font-semibold text-white">
                      GameVault Hub
                    </span>
                    <button
                      type="button"
                      onClick={() => setSidebarOpen(false)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <nav className="space-y-1">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.key);
                            setSidebarOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                            active
                              ? "bg-[#ea580c] text-white"
                              : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Icon className="h-4 w-4" />
                            <span>{item.label}</span>
                          </span>
                          {typeof item.badge === "number" && item.badge > 0 && (
                            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px]">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-600/20 py-2.5 text-xs font-semibold text-rose-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1">
          {/* Clean Header Bar */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {pageMeta[activeTab].title}
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                {pageMeta[activeTab].subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {data?.user.city && (
                <span className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114] px-3.5 py-2 text-xs text-zinc-400 md:inline-flex">
                  <MapPin className="h-3.5 w-3.5 text-[#ea580c]" />
                  <span>
                    {data.user.city}
                    {data.user.country ? `, ${data.user.country}` : ""}
                  </span>
                </span>
              )}
              <button
                type="button"
                onClick={() => void loadDashboard(true)}
                disabled={refreshing}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-[#141418] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#ea580c]/50 hover:text-white disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#ea580c]" : ""}`}
                />
                <span>Sync</span>
              </button>
            </div>
          </div>

          {/* Floating Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-6 flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
                  toast.type === "ok"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-200"
                }`}
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{toast.text}</span>
                </span>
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

          {/* Loading / Locked / Error */}
          {!unlocked ? (
            <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center">
              <Lock className="mx-auto h-10 w-10 text-[#ea580c]" />
              <h2 className="mt-4 text-lg font-semibold text-white">
                Dashboard Locked
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Verify your account email and password to access your member dashboard.
              </p>
              <button
                type="button"
                onClick={() => setGateMode("dashboard")}
                className="mt-5 cursor-pointer rounded-xl bg-[#ea580c] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#c2410c]"
              >
                Verify &amp; Unlock Dashboard
              </button>
            </div>
          ) : loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-32 animate-pulse rounded-2xl border border-white/[0.06] bg-[#111114]"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-rose-500/25 bg-rose-500/10 p-6 text-sm text-rose-200">
              <p className="font-medium">{error}</p>
              <button
                type="button"
                onClick={() => void loadDashboard(false)}
                className="mt-4 cursor-pointer rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-medium text-white"
              >
                Retry
              </button>
            </div>
          ) : data ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                {/* ==================== OVERVIEW BENTO ==================== */}
                {activeTab === "overview" && (
                  <div className="space-y-6">
                    {/* Unverified Email Banner (only if unverified) */}
                    {!data.user.email_verified_at && (
                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Sparkles className="h-5 w-5 text-amber-400" />
                          <div>
                            <p className="text-sm font-medium text-amber-100">
                              Verify your email to unlock full vault dispatch
                            </p>
                            <p className="text-xs text-amber-200/75">
                              We sent a confirmation link to {data.user.email}.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleResendVerification}
                          disabled={resendingVerify}
                          className="cursor-pointer rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-black transition hover:bg-amber-400 disabled:opacity-50"
                        >
                          {resendingVerify ? "Sending..." : "Resend Link"}
                        </button>
                      </div>
                    )}

                    {/* 4 Bento KPI Tiles */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="group cursor-pointer rounded-2xl border border-white/[0.08] bg-[#111114] p-5 text-left transition-all hover:border-[#ea580c]/40 hover:bg-[#15151a]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-400">
                            Total Orders
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-zinc-300 group-hover:bg-[#ea580c]/15 group-hover:text-[#ea580c]">
                            <Package className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-4 text-3xl font-semibold tabular-nums text-white">
                          {data.stats.total_orders}
                        </p>
                        <p className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-500 group-hover:text-[#ea580c]">
                          <span>View history</span>
                          <ArrowRight className="h-3 w-3" />
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("payments")}
                        className="group cursor-pointer rounded-2xl border border-white/[0.08] bg-[#111114] p-5 text-left transition-all hover:border-emerald-500/40 hover:bg-[#15151a]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-400">
                            Wallet Balance
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                            <Wallet className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-4 text-3xl font-semibold tabular-nums text-emerald-300">
                          ${Number(data.user.wallet_balance ?? 0).toFixed(2)}
                        </p>
                        <p className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-500 group-hover:text-emerald-400">
                          <span>Spent: ${Number(data.stats.total_spent).toFixed(2)}</span>
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="group cursor-pointer rounded-2xl border border-white/[0.08] bg-[#111114] p-5 text-left transition-all hover:border-amber-500/40 hover:bg-[#15151a]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-400">
                            Pending Checkout
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                            <Clock className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-4 text-3xl font-semibold tabular-nums text-white">
                          {data.stats.pending_payments}
                        </p>
                        <p className="mt-2 text-xs text-zinc-500">
                          Awaiting BTC / Gift Card
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("vault")}
                        className="group cursor-pointer rounded-2xl border border-white/[0.08] bg-[#111114] p-5 text-left transition-all hover:border-sky-500/40 hover:bg-[#15151a]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-400">
                            Digital Vault
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                            <KeyRound className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-4 text-3xl font-semibold tabular-nums text-white">
                          {data.stats.digital_items}
                        </p>
                        <p className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-500 group-hover:text-sky-400">
                          <span>Open keys</span>
                          <ArrowRight className="h-3 w-3" />
                        </p>
                      </button>
                    </div>

                    {/* 2 Bento Storefront Portal Cards */}
                    <div className="grid gap-4 md:grid-cols-2">
                      <Link
                        href="/marketplace/digital"
                        className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#16161b] via-[#111114] to-[#0c141a] p-6 transition-all hover:border-sky-500/40"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-[11px] font-medium text-sky-300">
                              <Gamepad2 className="h-3.5 w-3.5" />
                              Instant Digital Delivery
                            </span>
                            <h2 className="mt-3 text-xl font-semibold text-white">
                              Digital Marketplace
                            </h2>
                            <p className="mt-1 text-sm text-zinc-400">
                              PS5 & PC game keys, DLCs, Robux, V-Bucks & memberships.
                            </p>
                          </div>
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-sky-400/50 group-hover:text-sky-300">
                            <ArrowUpRight className="h-5 w-5" />
                          </span>
                        </div>
                      </Link>

                      <Link
                        href="/marketplace/physical"
                        className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#1b130e] via-[#111114] to-[#111114] p-6 transition-all hover:border-[#ea580c]/50"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ea580c]/15 px-3 py-1 text-[11px] font-medium text-[#fb923c]">
                              <Cpu className="h-3.5 w-3.5" />
                              Pro Hardware Dispatch
                            </span>
                            <h2 className="mt-3 text-xl font-semibold text-white">
                              Physical Hardware
                            </h2>
                            <p className="mt-1 text-sm text-zinc-400">
                              RTX 5090 rigs, PS5 Pro, 4K OLED monitors & pro gear.
                            </p>
                          </div>
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#ea580c] group-hover:text-[#ea580c]">
                            <ArrowUpRight className="h-5 w-5" />
                          </span>
                        </div>
                      </Link>
                    </div>

                    {/* Recent Orders + Latest Inbox Bento */}
                    <div className="grid gap-6 lg:grid-cols-12">
                      {/* Recent Orders */}
                      <section className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6 lg:col-span-7">
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-semibold text-white">
                            Recent Orders
                          </h3>
                          <button
                            type="button"
                            onClick={() => setActiveTab("orders")}
                            className="cursor-pointer text-xs font-medium text-[#fb923c] hover:text-[#ea580c]"
                          >
                            View all ({data.orders.length})
                          </button>
                        </div>

                        {data.orders.length === 0 ? (
                          <div className="mt-6 rounded-2xl border border-dashed border-white/10 py-10 text-center">
                            <p className="text-sm text-zinc-400">
                              No orders placed yet.
                            </p>
                            <Link
                              href="/products"
                              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-medium text-white"
                            >
                              Browse Marketplace
                            </Link>
                          </div>
                        ) : (
                          <div className="mt-4 divide-y divide-white/[0.06]">
                            {data.orders.slice(0, 5).map((order) => {
                              const firstItem = order.items?.[0];
                              const thumb = firstItem?.product?.image_url;
                              return (
                                <div
                                  key={order.id}
                                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-0"
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    {thumb ? (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={thumb}
                                        alt={firstItem?.product_name || order.order_number}
                                        className="h-12 w-16 shrink-0 rounded-xl border border-white/10 bg-black/40 object-cover"
                                      />
                                    ) : (
                                      <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                                        <Package className="h-5 w-5 text-[#ea580c]" />
                                      </div>
                                    )}
                                    <div className="min-w-0">
                                      <p className="truncate text-sm font-semibold text-white">
                                        {firstItem?.product_name || order.order_number}
                                      </p>
                                      <div className="mt-1 flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-[11px] text-zinc-400">
                                          {order.order_number}
                                        </span>
                                        <StatusPill value={order.payment_status} />
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span className="text-sm font-semibold tabular-nums text-zinc-100">
                                      ${Number(order.total).toFixed(2)}
                                    </span>
                                    {order.payment_status !== "paid" ? (
                                      <Link
                                        href={`/orders/${order.order_number}/payment`}
                                        className="rounded-xl bg-[#ea580c] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#c2410c]"
                                      >
                                        Pay Now
                                      </Link>
                                    ) : (
                                      <Link
                                        href={`/orders/${order.order_number}`}
                                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
                                      >
                                        View
                                      </Link>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>

                      {/* Inbox Preview */}
                      <section className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6 lg:col-span-5">
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-semibold text-white">
                            Notifications
                          </h3>
                          <button
                            type="button"
                            onClick={() => setActiveTab("notifications")}
                            className="cursor-pointer text-xs font-medium text-[#fb923c] hover:text-[#ea580c]"
                          >
                            Inbox ({data.stats.unread_notifications} new)
                          </button>
                        </div>

                        {data.notifications.length === 0 ? (
                          <div className="mt-6 rounded-2xl border border-dashed border-white/10 py-10 text-center text-sm text-zinc-500">
                            You&apos;re all caught up.
                          </div>
                        ) : (
                          <div className="mt-4 space-y-3">
                            {data.notifications.slice(0, 4).map((note) => (
                              <div
                                key={note.id}
                                className={`rounded-2xl border p-4 transition ${
                                  note.read_at
                                    ? "border-white/[0.05] bg-white/[0.02]"
                                    : "border-[#ea580c]/30 bg-[#ea580c]/[0.07]"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-medium text-white">
                                    {note.title}
                                  </p>
                                  {!note.read_at && (
                                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#ea580c]" />
                                  )}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                                  {note.message}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    </div>
                  </div>
                )}

                {/* ==================== ORDERS ==================== */}
                {activeTab === "orders" && (
                  <div className="space-y-4">
                    {data.orders.length === 0 ? (
                      <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center">
                        <Package className="mx-auto h-10 w-10 text-zinc-600" />
                        <p className="mt-3 text-base font-medium text-white">
                          No orders yet
                        </p>
                        <p className="mt-1 text-sm text-zinc-400">
                          Explore our digital games and pro hardware to place your first order.
                        </p>
                        <Link
                          href="/products"
                          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-5 py-2.5 text-xs font-semibold text-white"
                        >
                          <span>Explore Store</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    ) : (
                      data.orders.map((order) => (
                        <div
                          key={order.id}
                          className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 transition hover:border-white/15"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-mono text-sm font-semibold text-white">
                                  {order.order_number}
                                </span>
                                <StatusPill value={order.status} />
                                <StatusPill value={order.payment_status} />
                              </div>
                              <p className="mt-1 text-xs text-zinc-500">
                                Placed{" "}
                                {new Date(order.created_at).toLocaleString()}
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-lg font-semibold tabular-nums text-white">
                                {order.currency} $
                                {Number(order.total).toFixed(2)}
                              </span>
                              {order.payment_status !== "paid" && (
                                <Link
                                  href={`/orders/${order.order_number}/payment`}
                                  className="rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
                                >
                                  Complete Payment
                                </Link>
                              )}
                              <Link
                                href={`/orders/${order.order_number}`}
                                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
                              >
                                Details
                              </Link>
                            </div>
                          </div>

                          {order.items && order.items.length > 0 && (
                            <div className="mt-4 space-y-2.5 border-t border-white/[0.06] pt-3.5">
                              {order.items.map((it) => (
                                <div
                                  key={it.id}
                                  className="flex items-center justify-between gap-3 text-xs text-zinc-300"
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    {it.product?.image_url ? (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={it.product.image_url}
                                        alt={it.product_name}
                                        className="h-10 w-14 shrink-0 rounded-lg border border-white/10 bg-black/40 object-cover"
                                      />
                                    ) : (
                                      <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                                        <Package className="h-4 w-4 text-[#ea580c]" />
                                      </div>
                                    )}
                                    <span className="truncate font-medium text-zinc-200">
                                      {it.product_name}{" "}
                                      <span className="text-zinc-500">
                                        × {it.quantity}
                                      </span>
                                    </span>
                                  </div>
                                  <span className="shrink-0 tabular-nums text-zinc-400">
                                    ${Number(it.subtotal).toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ==================== DIGITAL VAULT ==================== */}
                {activeTab === "vault" && (
                  <div className="grid gap-4 md:grid-cols-2">
                    {data.digital_vault.length === 0 ? (
                      <div className="col-span-full rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center">
                        <KeyRound className="mx-auto h-10 w-10 text-zinc-600" />
                        <p className="mt-3 text-base font-medium text-white">
                          Your Digital Vault is empty
                        </p>
                        <p className="mt-1 text-sm text-zinc-400">
                          Purchased digital games, passes, and codes will appear here for instant reveal.
                        </p>
                        <Link
                          href="/marketplace/digital"
                          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-5 py-2.5 text-xs font-semibold text-white"
                        >
                          Browse Digital Games
                        </Link>
                      </div>
                    ) : (
                      data.digital_vault.map((item) => {
                        const revealed = revealedKeys[item.id];
                        return (
                          <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
                          >
                            <div className="flex items-start gap-4">
                              {item.product_image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.product_image}
                                  alt={item.product_name}
                                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
                                  <KeyRound className="h-6 w-6 text-[#ea580c]" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-white">
                                  {item.product_name}
                                </p>
                                <p className="mt-0.5 text-xs text-zinc-400">
                                  {item.platform} · {item.order_number}
                                </p>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  <StatusPill value={item.payment_status} />
                                  <StatusPill value={item.fulfillment_status} />
                                </div>
                              </div>
                            </div>

                            <div className="mt-4 border-t border-white/[0.06] pt-4">
                              {revealed ? (
                                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 font-mono text-xs text-emerald-200">
                                  {revealed}
                                </div>
                              ) : item.payment_status === "paid" ? (
                                <button
                                  type="button"
                                  onClick={() => void handleRevealKey(item)}
                                  disabled={revealingId === item.id}
                                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#ea580c] py-2.5 text-xs font-semibold text-white hover:bg-[#c2410c] disabled:opacity-50"
                                >
                                  <KeyRound className="h-3.5 w-3.5" />
                                  <span>
                                    {revealingId === item.id
                                      ? "Decrypting..."
                                      : "Reveal Digital Key"}
                                  </span>
                                </button>
                              ) : (
                                <Link
                                  href={`/orders/${item.order_number}/payment`}
                                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#ea580c]/40 bg-[#ea580c]/10 py-2.5 text-xs font-semibold text-[#fb923c] hover:bg-[#ea580c] hover:text-white"
                                >
                                  <span>Complete Payment to Unlock</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* ==================== DRIVER CHAT ==================== */}
                {activeTab === "driver" && (
                  <div className="grid gap-6 lg:grid-cols-12">
                    <form
                      onSubmit={handleSendDriverMessage}
                      className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6 lg:col-span-5"
                    >
                      <div className="flex items-center gap-2.5">
                        <Truck className="h-4 w-4 text-[#ea580c]" />
                        <h3 className="text-base font-semibold text-white">
                          Send Note to Driver
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        Share gate codes, landmarks, or drop-off instructions. Dispatch approves and forwards your message directly to your driver.
                      </p>

                      <div className="mt-5 space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Select Order
                          </label>
                          <select
                            value={driverOrderId || String(data.orders[0]?.id || "")}
                            onChange={(e) => setDriverOrderId(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ea580c]"
                          >
                            {data.orders.map((o) => (
                              <option key={o.id} value={o.id} className="bg-[#0d0d11]">
                                {o.order_number} ({o.payment_status})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Message for Driver
                          </label>
                          <textarea
                            rows={4}
                            required
                            value={driverText}
                            onChange={(e) => setDriverText(e.target.value)}
                            placeholder="e.g., Call me at the main estate gate when 5 minutes away..."
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-[#ea580c]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={sendingDriverMsg || data.orders.length === 0}
                          className="w-full cursor-pointer rounded-xl bg-[#ea580c] py-2.5 text-sm font-semibold text-white hover:bg-[#c2410c] disabled:opacity-50"
                        >
                          {sendingDriverMsg ? "Sending..." : "Send Message to Driver"}
                        </button>
                      </div>
                    </form>

                    <div className="space-y-3 lg:col-span-7">
                      {!data.driver_messages || data.driver_messages.length === 0 ? (
                        <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center text-sm text-zinc-400">
                          No driver messages yet. Send your first delivery note on the left.
                        </div>
                      ) : (
                        data.driver_messages.map((m) => (
                          <div
                            key={m.id}
                            className={`rounded-2xl border p-5 ${
                              m.sender_role === "admin"
                                ? "border-emerald-500/30 bg-emerald-500/10"
                                : "border-white/[0.08] bg-[#111114]"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[#fb923c]">
                                {m.sender_role === "admin" ? "Driver / Dispatch" : "You"} ·{" "}
                                {m.order?.order_number}
                              </span>
                              <StatusPill
                                value={
                                  m.sender_role === "admin"
                                    ? "verified"
                                    : m.is_approved
                                      ? "approved"
                                      : "pending"
                                }
                              />
                            </div>
                            <p className="mt-2 text-sm text-zinc-100">{m.message}</p>
                            <p className="mt-2 text-[11px] text-zinc-500">
                              {new Date(m.created_at).toLocaleString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* ==================== PAYMENTS ==================== */}
                {activeTab === "payments" && (
                  <div className="space-y-3">
                    {data.payments.length === 0 ? (
                      <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center text-sm text-zinc-400">
                        No payment submissions recorded yet.
                      </div>
                    ) : (
                      data.payments.map((pay) => (
                        <div
                          key={pay.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
                        >
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-sm font-semibold text-white">
                                {pay.order?.order_number || `Order #${pay.order_id}`}
                              </span>
                              <StatusPill value={pay.status} />
                            </div>
                            <p className="mt-1 text-xs text-zinc-400">
                              Method:{" "}
                              <span className="uppercase text-zinc-200">
                                {pay.payment_method}
                              </span>
                              {pay.btc_txid
                                ? ` · TXID ${pay.btc_txid.slice(0, 14)}...`
                                : ""}
                              {pay.itunes_card_last4
                                ? ` · Card •••• ${pay.itunes_card_last4}`
                                : ""}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-base font-semibold tabular-nums text-white">
                              ${Number(pay.amount).toFixed(2)} {pay.currency}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {new Date(pay.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ==================== NOTIFICATIONS ==================== */}
                {activeTab === "notifications" && (
                  <div className="space-y-4">
                    {data.notifications.length > 0 && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-[#111114] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-[#ea580c]/50 hover:text-white"
                        >
                          <Check className="h-3.5 w-3.5 text-[#ea580c]" />
                          <span>Mark all as read</span>
                        </button>
                      </div>
                    )}

                    {data.notifications.length === 0 ? (
                      <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center text-sm text-zinc-400">
                        No notifications yet.
                      </div>
                    ) : (
                      data.notifications.map((note) => (
                        <div
                          key={note.id}
                          className={`flex flex-wrap items-start justify-between gap-4 rounded-2xl border p-5 ${
                            note.read_at
                              ? "border-white/[0.06] bg-[#111114]"
                              : "border-[#ea580c]/35 bg-[#ea580c]/[0.06]"
                          }`}
                        >
                          <div className="max-w-2xl">
                            <p className="text-sm font-semibold text-white">
                              {note.title}
                            </p>
                            <p className="mt-1 text-sm text-zinc-400">
                              {note.message}
                            </p>
                            <p className="mt-2 text-[11px] text-zinc-500">
                              {new Date(note.created_at).toLocaleString()}
                            </p>
                          </div>
                          {!note.read_at && (
                            <button
                              type="button"
                              onClick={() => void handleMarkRead(note.id)}
                              className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ==================== WISHLIST ==================== */}
                {activeTab === "wishlist" && (
                  <div className="space-y-8">
                    {data.wishlist.length === 0 ? (
                      <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-10 text-center">
                        <Heart className="mx-auto h-9 w-9 text-zinc-600" />
                        <p className="mt-3 text-sm font-medium text-white">
                          No saved items yet
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          Save products below or from the marketplace to track them here.
                        </p>
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {data.wishlist.map((entry) => (
                          <div
                            key={entry.id}
                            className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114]"
                          >
                            {entry.product.image_url && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={entry.product.image_url}
                                alt={entry.product.name}
                                className="h-40 w-full object-cover"
                              />
                            )}
                            <div className="p-4">
                              <p className="truncate text-sm font-semibold text-white">
                                {entry.product.name}
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#fb923c]">
                                ${Number(entry.product.price).toFixed(2)}
                              </p>
                              <div className="mt-4 flex items-center gap-2">
                                <Link
                                  href={`/products/${entry.product.slug}`}
                                  className="flex-1 rounded-xl bg-[#ea580c] py-2 text-center text-xs font-semibold text-white hover:bg-[#c2410c]"
                                >
                                  View Product
                                </Link>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleRemoveWishlist(entry.product_id)
                                  }
                                  className="cursor-pointer rounded-xl border border-white/10 p-2 text-zinc-400 hover:border-rose-500/40 hover:text-rose-400"
                                  aria-label="Remove from wishlist"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Recommended Picks */}
                    {data.suggested_products.length > 0 && (
                      <div>
                        <h3 className="mb-4 text-base font-semibold text-white">
                          Recommended for You
                        </h3>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {data.suggested_products.slice(0, 6).map((prod) => {
                            const isSaved = savedProductIds.has(prod.id);
                            return (
                              <div
                                key={prod.id}
                                className="flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-[#111114] p-3.5"
                              >
                                {prod.image_url && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={prod.image_url}
                                    alt={prod.name}
                                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <Link
                                    href={`/products/${prod.slug}`}
                                    className="block truncate text-sm font-medium text-white hover:text-[#fb923c]"
                                  >
                                    {prod.name}
                                  </Link>
                                  <p className="text-xs font-semibold text-[#fb923c]">
                                    ${Number(prod.price).toFixed(2)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  disabled={isSaved}
                                  onClick={() => void handleAddWishlist(prod.id)}
                                  className={`cursor-pointer rounded-xl p-2 transition ${
                                    isSaved
                                      ? "bg-[#ea580c]/20 text-[#ea580c]"
                                      : "bg-white/[0.05] text-zinc-400 hover:bg-[#ea580c] hover:text-white"
                                  }`}
                                  aria-label="Save item"
                                >
                                  <Heart className="h-4 w-4" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== PROFILE & SECURITY ==================== */}
                {activeTab === "profile" && (
                  <div className="grid gap-6 lg:grid-cols-2">
                    <form
                      onSubmit={handleSaveProfile}
                      className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6"
                    >
                      <div className="flex items-center gap-2.5">
                        <User className="h-4 w-4 text-[#ea580c]" />
                        <h3 className="text-base font-semibold text-white">
                          Profile Details
                        </h3>
                      </div>

                      <div className="mt-5 space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            required
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20"
                          />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-zinc-400">
                              Country
                            </label>
                            <input
                              type="text"
                              value={profileCountry}
                              onChange={(e) => setProfileCountry(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-zinc-400">
                              City
                            </label>
                            <input
                              type="text"
                              value={profileCity}
                              onChange={(e) => setProfileCity(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={savingProfile}
                          className="w-full cursor-pointer rounded-xl bg-[#ea580c] py-2.5 text-sm font-semibold text-white transition hover:bg-[#c2410c] disabled:opacity-50"
                        >
                          {savingProfile ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>

                    <form
                      onSubmit={handleUpdatePassword}
                      className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6"
                    >
                      <div className="flex items-center gap-2.5">
                        <Lock className="h-4 w-4 text-[#ea580c]" />
                        <h3 className="text-base font-semibold text-white">
                          Update Password
                        </h3>
                      </div>

                      <div className="mt-5 space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Current Password
                          </label>
                          <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            New Password
                          </label>
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={savingPassword}
                          className="w-full cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] py-2.5 text-sm font-semibold text-white transition hover:border-[#ea580c] hover:bg-[#ea580c] disabled:opacity-50"
                        >
                          {savingPassword ? "Updating..." : "Update Password"}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* ==================== SUPPORT ==================== */}
                {activeTab === "support" && (
                  <div className="grid gap-6 lg:grid-cols-12">
                    <form
                      onSubmit={handleCreateTicket}
                      className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6 lg:col-span-5"
                    >
                      <h3 className="text-base font-semibold text-white">
                        Open a Ticket
                      </h3>
                      <div className="mt-5 space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Topic
                          </label>
                          <select
                            value={ticketCategory}
                            onChange={(e) => setTicketCategory(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white focus:border-[#ea580c] focus:outline-none"
                          >
                            <option value="order">Order & Delivery</option>
                            <option value="payment">BTC / Gift Card Payment</option>
                            <option value="digital_key">Digital Key Activation</option>
                            <option value="account">Account & Security</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Order Number (optional)
                          </label>
                          <input
                            type="text"
                            value={ticketOrder}
                            onChange={(e) => setTicketOrder(e.target.value)}
                            placeholder="GV-XXXXXXXXXX"
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#ea580c] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Subject
                          </label>
                          <input
                            type="text"
                            value={ticketSubject}
                            onChange={(e) => setTicketSubject(e.target.value)}
                            required
                            placeholder="How can we help?"
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#ea580c] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-400">
                            Message
                          </label>
                          <textarea
                            rows={4}
                            value={ticketMessage}
                            onChange={(e) => setTicketMessage(e.target.value)}
                            required
                            placeholder="Describe your issue..."
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0d] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#ea580c] focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submittingTicket}
                          className="w-full cursor-pointer rounded-xl bg-[#ea580c] py-2.5 text-sm font-semibold text-white transition hover:bg-[#c2410c] disabled:opacity-50"
                        >
                          {submittingTicket ? "Submitting..." : "Submit Ticket"}
                        </button>
                      </div>
                    </form>

                    <div className="space-y-3 lg:col-span-7">
                      {data.tickets.length === 0 ? (
                        <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-12 text-center text-sm text-zinc-400">
                          No support tickets submitted yet.
                        </div>
                      ) : (
                        data.tickets.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs text-[#fb923c]">
                                {t.ticket_number}
                              </span>
                              <StatusPill value={t.status} />
                            </div>
                            <p className="mt-2 text-sm font-semibold text-white">
                              {t.subject}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                              {t.message}
                            </p>
                            {t.admin_reply && (
                              <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                                <span className="font-semibold">
                                  GameVault Support:
                                </span>{" "}
                                {t.admin_reply}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          ) : null}
        </main>
      </div>

      <CredentialGateModal
        key={`${gateMode || "closed"}-${data?.user.email || ""}`}
        mode={gateMode}
        defaultEmail={data?.user.email || ""}
        onClose={() => {
          setGateMode(null);
          if (!unlocked) {
            router.push("/");
          }
        }}
        onVerified={handleGateVerified}
      />

      {/* Animated Account Credited Pop-Up Notification */}
      <AnimatePresence>
        {activeCreditPopup && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setDismissedCreditIds((prev) => [...prev, activeCreditPopup.id]);
                void handleMarkRead(activeCreditPopup.id);
              }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 330, damping: 26 }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-emerald-500/40 bg-[#111114] p-6 text-white shadow-[0_24px_80px_rgba(16,185,129,0.28)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                    <Wallet className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                      GameVault Wallet Update
                    </span>
                    <h3 className="text-lg font-semibold text-white">
                      {activeCreditPopup.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDismissedCreditIds((prev) => [
                      ...prev,
                      activeCreditPopup.id,
                    ]);
                    void handleMarkRead(activeCreditPopup.id);
                  }}
                  className="cursor-pointer rounded-xl p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close credit popup"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                {activeCreditPopup.message}
              </p>

              <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3">
                <span className="text-xs font-medium text-emerald-200">
                  Updated Wallet Balance
                </span>
                <span className="font-mono text-lg font-bold text-emerald-300">
                  ${Number(data?.user.wallet_balance ?? 0).toFixed(2)} USD
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDismissedCreditIds((prev) => [
                    ...prev,
                    activeCreditPopup.id,
                  ]);
                  void handleMarkRead(activeCreditPopup.id);
                }}
                className="mt-5 w-full cursor-pointer rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Awesome, Got It
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
