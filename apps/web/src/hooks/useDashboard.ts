"use client";

import { useCallback, useEffect, useState } from "react";
import { getApiUrl, getStoredToken } from "@/lib/auth";

export interface DashboardStats {
  total_invested: number;
  total_earned: number;
  orders_count: number;
  unread_notifications: number;
}

export interface InvestmentLog {
  id: number;
  amount_added: number;
  balance_after: number;
  type: string;
  message: string | null;
  created_at: string;
}

export interface Investment {
  id: number;
  principal: number;
  current_balance: number;
  target_amount: number;
  currency: string;
  status: string;
  progress: number;
  started_at: string;
  matures_at: string | null;
  days_remaining: number | null;
  logs: InvestmentLog[];
}

export interface VaultNotif {
  id: number;
  type: string;
  title: string;
  body: string;
  icon: string | null;
  amount: number | null;
  is_read: boolean;
  created_at: string;
}

export interface DashboardData {
  user: {
    id: number;
    name: string;
    email: string;
    country: string | null;
    city: string | null;
    email_verified_at: string | null;
    wallet_balance: number;
  };
  stats: DashboardStats;
  active_investment: Investment | null;
  notifications: VaultNotif[];
}

function authHeaders() {
  const token = getStoredToken();
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiUrl()}/dashboard`, {
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to load dashboard");
      const json = await res.json();
      setData(json.data as DashboardData);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const fundWallet = useCallback(
    async (amount: number, method: string, provider: string, reference: string, proof?: File) => {
      const form = new FormData();
      form.append("amount", String(amount));
      form.append("method", method);
      form.append("provider", provider);
      form.append("reference", reference);
      if (proof) form.append("proof", proof);
      const token = getStoredToken();
      const res = await fetch(`${getApiUrl()}/wallet/deposit`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: form,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to submit deposit");
      await refresh();
      return json;
    },
    [refresh]
  );

  // ── Investment actions ─────────────────────────────────────────────────────

  const startInvestment = useCallback(
    async (principal: number, targetAmount: number) => {
      const res = await fetch(`${getApiUrl()}/investments`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ principal, target_amount: targetAmount }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to start investment");
      await refresh();
      return json;
    },
    [refresh]
  );

  const requestWithdrawal = useCallback(
    async (investmentId: number) => {
      const res = await fetch(
        `${getApiUrl()}/investments/${investmentId}/withdraw`,
        { method: "POST", headers: authHeaders() }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to request withdrawal");
      await refresh();
      return json;
    },
    [refresh]
  );

  // ── Notification actions ───────────────────────────────────────────────────

  const markRead = useCallback(
    async (notifId: number) => {
      await fetch(`${getApiUrl()}/notifications/${notifId}/read`, {
        method: "POST",
        headers: authHeaders(),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              notifications: prev.notifications.map((n) =>
                n.id === notifId ? { ...n, is_read: true } : n
              ),
              stats: {
                ...prev.stats,
                unread_notifications: Math.max(
                  0,
                  prev.stats.unread_notifications - 1
                ),
              },
            }
          : prev
      );
    },
    []
  );

  const markAllRead = useCallback(async () => {
    await fetch(`${getApiUrl()}/notifications/read-all`, {
      method: "POST",
      headers: authHeaders(),
    });
    setData((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) => ({
              ...n,
              is_read: true,
            })),
            stats: { ...prev.stats, unread_notifications: 0 },
          }
        : prev
    );
  }, []);

  return {
    data,
    loading,
    error,
    refresh,
    fundWallet,
    startInvestment,
    requestWithdrawal,
    markRead,
    markAllRead,
  };
}
