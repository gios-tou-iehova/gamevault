"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  BellOff,
  Bitcoin,
  CheckCheck,
  ChevronRight,
  CircleDollarSign,
  Clock,
  CreditCard,
  Flame,
  Gift,
  Home,
  KeyRound,
  LogOut,
  Package,
  RefreshCw,
  Shield,
  TrendingUp,
  Trophy,
  Upload,
  User,
  Wallet,
  X,
} from "lucide-react";
import { logoutMember } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";
import { useDashboard, type Investment, type VaultNotif } from "@/hooks/useDashboard";
import SiteHeader from "@/components/SiteHeader";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const O  = "#ea580c";   // orange accent
const OL = "#fff7ed";   // orange-50 light
const OB = "#fed7aa";   // orange-200 border
const TX = "#1a0a00";   // near-black text
const MT = "#78350f";   // muted text
const LT = "#c4956a";   // light muted

function fmt(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
      <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-[0.06]"
        style={{ background: color }} />
      <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl"
        style={{ background: `${color}15` }}>
        <Icon className="h-5 w-5" style={{ color }} />
      </div>
      <p className="mb-0.5 text-xs font-medium text-[#9a7a5a] uppercase tracking-wider">{label}</p>
      <p className="text-2xl font-bold" style={{ color: TX }}>{value}</p>
      {sub && <p className="mt-0.5 text-xs" style={{ color: LT }}>{sub}</p>}
    </div>
  );
}

// ─── Wallet Funding Modal ─────────────────────────────────────────────────────
function FundWalletModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (amount: number, method: string, provider: string, reference: string, proof?: File) => Promise<void>;
}) {
  const [step, setStep] = useState<"method" | "details" | "done">("method");
  const [method, setMethod] = useState<"gift_card" | "btc" | "crypto_wallet">("gift_card");
  const [amount, setAmount] = useState("100");
  const [provider, setProvider] = useState("");
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const METHODS = [
    { key: "gift_card",     label: "Gift Card",    sub: "iTunes, Amazon, Steam, PSN, Xbox…", icon: Gift,    color: "#7c3aed" },
    { key: "btc",           label: "Bitcoin",      sub: "BTC on-chain wallet transfer",       icon: Bitcoin, color: "#f59e0b" },
    { key: "crypto_wallet", label: "Crypto Wallet",sub: "USDT, ETH, BNB or any wallet",       icon: Wallet,  color: "#0891b2" },
  ] as const;

  const GIFT_PROVIDERS = ["iTunes / Apple", "Amazon", "Steam", "PlayStation", "Xbox", "Google Play", "Vanilla", "Other"];
  const CRYPTO_PROVIDERS = ["USDT (TRC-20)", "USDT (ERC-20)", "Ethereum (ETH)", "BNB (BEP-20)", "Other"];

  async function handleSubmit() {
    setErr(null);
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt < 100) { setErr("Minimum deposit is $100."); return; }
    if (!provider.trim()) { setErr("Please select or enter a provider."); return; }
    if (!reference.trim()) { setErr("Please enter the required reference/code."); return; }
    setBusy(true);
    try {
      await onSubmit(amt, method, provider, reference, proof ?? undefined);
      setStep("done");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Submission failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/10">
        {/* Header */}
        <div className="relative overflow-hidden px-6 py-5" style={{ background: `linear-gradient(135deg, ${O}, #c2410c)` }}>
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-white/70">GameVault</p>
              <h2 className="text-xl font-bold text-white mt-0.5">Fund Your Wallet</h2>
            </div>
            <button onClick={onClose} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {step === "done" ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <CheckCheck className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-bold text-[#1a0a00]">Deposit Submitted!</h3>
              <p className="mt-2 text-sm text-[#78350f]">
                Your deposit is under review. We'll credit your wallet and notify you once it's approved — usually within a few hours.
              </p>
              <button onClick={onClose}
                className="mt-6 w-full rounded-xl py-3 font-semibold text-white text-sm"
                style={{ background: `linear-gradient(135deg, ${O}, #c2410c)` }}>
                Back to Dashboard
              </button>
            </div>
          ) : step === "method" ? (
            <div className="space-y-3">
              <p className="text-sm font-medium" style={{ color: TX }}>Choose your funding method:</p>
              {METHODS.map((m) => (
                <button key={m.key} type="button"
                  onClick={() => { setMethod(m.key); setProvider(""); }}
                  className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all ${
                    method === m.key ? "border-[#ea580c] bg-[#fff7ed]" : "border-transparent bg-[#fafaf9] hover:border-orange-100"
                  }`}>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `${m.color}15` }}>
                    <m.icon className="h-5 w-5" style={{ color: m.color }} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: TX }}>{m.label}</p>
                    <p className="text-xs" style={{ color: MT }}>{m.sub}</p>
                  </div>
                  {method === m.key && (
                    <div className="ml-auto h-5 w-5 rounded-full flex items-center justify-center" style={{ background: O }}>
                      <div className="h-2 w-2 rounded-full bg-white" />
                    </div>
                  )}
                </button>
              ))}
              <button onClick={() => setStep("details")}
                className="mt-2 w-full cursor-pointer rounded-xl py-3.5 font-semibold text-white text-sm"
                style={{ background: `linear-gradient(135deg, ${O}, #c2410c)` }}>
                Continue →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Amount */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: MT }}>
                  Amount (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#c4956a]">$</span>
                  <input type="number" min="100" step="10" value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#fed7aa] bg-[#fff7ed] py-3 pl-9 pr-4 text-sm font-semibold focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20"
                    style={{ color: TX }} placeholder="100.00" />
                </div>
                <p className="mt-1 text-xs" style={{ color: LT }}>Minimum $100</p>
              </div>

              {/* Provider */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: MT }}>
                  {method === "gift_card" ? "Card Brand" : method === "btc" ? "Wallet App" : "Coin / Network"}
                </label>
                {method === "gift_card" ? (
                  <select value={provider} onChange={(e) => setProvider(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-sm focus:border-[#ea580c] focus:outline-none"
                    style={{ color: provider ? TX : LT }}>
                    <option value="">Select card brand…</option>
                    {GIFT_PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                ) : method === "crypto_wallet" ? (
                  <select value={provider} onChange={(e) => setProvider(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-sm focus:border-[#ea580c] focus:outline-none"
                    style={{ color: provider ? TX : LT }}>
                    <option value="">Select coin/network…</option>
                    {CRYPTO_PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                ) : (
                  <input type="text" value={provider} onChange={(e) => setProvider(e.target.value)}
                    placeholder="e.g. Coinbase, Trust Wallet, Ledger…"
                    className="w-full rounded-xl border-2 border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-sm focus:border-[#ea580c] focus:outline-none"
                    style={{ color: TX }} />
                )}
              </div>

              {/* Reference */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: MT }}>
                  {method === "gift_card" ? "Card Code / Receipt Number" : method === "btc" ? "Transaction ID (TXID)" : "Transaction Hash / Reference"}
                </label>
                <input type="text" value={reference} onChange={(e) => setReference(e.target.value)}
                  placeholder={method === "gift_card" ? "XXXX-XXXX-XXXX-XXXX" : method === "btc" ? "64-character hex txid…" : "0x… or txhash"}
                  className="w-full rounded-xl border-2 border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-sm font-mono focus:border-[#ea580c] focus:outline-none"
                  style={{ color: TX }} />
              </div>

              {/* Proof upload */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: MT }}>
                  Proof / Screenshot (optional but speeds up review)
                </label>
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-sm transition-colors hover:border-[#ea580c]/50">
                  <Upload className="h-4 w-4" style={{ color: O }} />
                  <span style={{ color: proof ? TX : LT }}>
                    {proof ? proof.name : "Click to upload JPG, PNG or PDF…"}
                  </span>
                </button>
                <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden"
                  onChange={(e) => setProof(e.target.files?.[0] ?? null)} />
              </div>

              {err && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <p className="text-xs text-red-600">{err}</p>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setStep("method")}
                  className="flex-1 cursor-pointer rounded-xl border-2 border-[#fed7aa] bg-white py-3 text-sm font-semibold hover:bg-[#fff7ed]"
                  style={{ color: TX }}>
                  ← Back
                </button>
                <button type="button" onClick={handleSubmit} disabled={busy}
                  className="flex-1 cursor-pointer rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-60"
                  style={{ background: `linear-gradient(135deg, ${O}, #c2410c)` }}>
                  {busy ? "Submitting…" : "Submit Deposit"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Investment Panel ─────────────────────────────────────────────────────────
function InvestmentPanel({
  investment, walletBalance, onStart, onWithdraw,
}: {
  investment: Investment | null;
  walletBalance: number;
  onStart: (p: number, t: number) => Promise<void>;
  onWithdraw: (id: number) => Promise<void>;
}) {
  const [principal, setPrincipal] = useState("100");
  const [target, setTarget]       = useState("150");
  const [busy, setBusy]           = useState(false);
  const [err, setErr]             = useState<string | null>(null);
  const [ok, setOk]               = useState<string | null>(null);

  const p = parseFloat(principal);
  const t = parseFloat(target);
  const profit = !isNaN(p) && !isNaN(t) && t > p ? t - p : 0;

  async function handleStart() {
    setErr(null); setOk(null);
    if (isNaN(p) || p < 100)   { setErr("Minimum investment is $100."); return; }
    if (isNaN(t) || t <= p)    { setErr("Target must be greater than your invest amount."); return; }
    if (p > walletBalance)     { setErr(`Insufficient balance. Wallet: $${fmt(walletBalance)}`); return; }
    setBusy(true);
    try { await onStart(p, t); setOk("Investment activated! You'll be notified as your balance grows."); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : "Failed."); }
    finally { setBusy(false); }
  }

  async function handleWithdraw() {
    if (!investment) return;
    setBusy(true); setErr(null);
    try { await onWithdraw(investment.id); setOk("Withdrawal requested! Team will process it shortly."); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : "Failed."); }
    finally { setBusy(false); }
  }

  const canWithdraw = investment?.status === "active" && investment.current_balance >= investment.target_amount;

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      {/* Title bar */}
      <div className="relative overflow-hidden px-6 py-4" style={{ background: `linear-gradient(135deg, ${O}, #c2410c)` }}>
        <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">GameVault Invest</h3>
            <p className="text-xs text-white/75">Fund wallet → invest → grow → withdraw</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {!investment ? (
          /* ── New investment form ── */
          <div className="space-y-5">
            {/* How it works */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Wallet,       n: "1", label: "Fund Wallet",    sub: "Min $100 via gift card or BTC" },
                { icon: TrendingUp,   n: "2", label: "Start Invest",   sub: "Set your target amount" },
                { icon: CircleDollarSign, n: "3", label: "Withdraw",   sub: "When balance hits target" },
              ].map(({ icon: Icon, n, label, sub }) => (
                <div key={n} className="flex flex-col items-center rounded-xl bg-[#fff7ed] p-4 text-center">
                  <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: O }}>
                    {n}
                  </div>
                  <p className="text-xs font-semibold" style={{ color: TX }}>{label}</p>
                  <p className="mt-0.5 text-[10px]" style={{ color: LT }}>{sub}</p>
                </div>
              ))}
            </div>

            {/* Wallet balance hint */}
            <div className="flex items-center justify-between rounded-xl bg-[#fff7ed] px-4 py-3">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4" style={{ color: O }} />
                <span className="text-sm font-medium" style={{ color: TX }}>Available Balance</span>
              </div>
              <span className="font-bold text-base" style={{ color: walletBalance >= 100 ? "#16a34a" : O }}>
                ${fmt(walletBalance)}
              </span>
            </div>

            {walletBalance < 100 && (
              <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs" style={{ color: MT }}>
                💡 <strong>Fund your wallet first</strong> to start investing. Use the <strong>Fund Wallet</strong> button above — pay with a gift card, BTC, or crypto. We'll review and credit your wallet.
              </div>
            )}

            {/* Amount inputs */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Invest Amount", val: principal, set: setPrincipal, hint: "Min. $100" },
                { label: "Target Amount", val: target,    set: setTarget,    hint: "Must exceed invest" },
              ].map(({ label, val, set, hint }) => (
                <div key={label}>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: MT }}>
                    {label}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold" style={{ color: LT }}>$</span>
                    <input type="number" min="100" step="10" value={val}
                      onChange={(e) => set(e.target.value)}
                      className="w-full rounded-xl border-2 border-[#fed7aa] bg-[#fff7ed] py-3 pl-8 pr-3 text-sm font-semibold focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20"
                      style={{ color: TX }} />
                  </div>
                  <p className="mt-1 text-[10px]" style={{ color: LT }}>{hint}</p>
                </div>
              ))}
            </div>

            {/* Profit preview */}
            {profit > 0 && (
              <div className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-4 py-3">
                <span className="text-xs font-medium" style={{ color: MT }}>Expected profit</span>
                <span className="font-bold" style={{ color: O }}>+${fmt(profit)}</span>
              </div>
            )}

            {err && (
              <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <p className="text-xs text-red-600">{err}</p>
              </div>
            )}
            {ok && (
              <div className="flex gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                <CheckCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <p className="text-xs text-green-700">{ok}</p>
              </div>
            )}

            <button type="button" onClick={handleStart} disabled={busy || walletBalance < 100}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white disabled:opacity-50"
              style={{ background: `linear-gradient(135deg, ${O}, #c2410c)` }}>
              <TrendingUp className="h-4 w-4" />
              {busy ? "Activating…" : "Start Investment →"}
            </button>
          </div>
        ) : (
          /* ── Active investment view ── */
          <div className="space-y-5">
            {/* Status */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  background: investment.status === "completed" ? "#dcfce7" : "#fff7ed",
                  color: investment.status === "completed" ? "#16a34a" : O,
                }}>
                <span className="h-1.5 w-1.5 rounded-full"
                  style={{ background: investment.status === "completed" ? "#16a34a" : O }} />
                {investment.status === "completed" ? "🏆 Target Reached" : "Active"}
              </span>
              {investment.days_remaining !== null && investment.status === "active" && (
                <span className="flex items-center gap-1 text-xs" style={{ color: LT }}>
                  <Clock className="h-3 w-3" />
                  {investment.days_remaining === 0 ? "Matures today" : `${investment.days_remaining}d left`}
                </span>
              )}
            </div>

            {/* Big balance card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#fff7ed] to-[#fef3e8] p-5 ring-1 ring-orange-200">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider" style={{ color: LT }}>Current Balance</p>
                  <p className="text-4xl font-black mt-1" style={{ color: TX }}>${fmt(investment.current_balance)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium" style={{ color: LT }}>Target</p>
                  <p className="text-xl font-bold" style={{ color: O }}>${fmt(investment.target_amount)}</p>
                </div>
              </div>
              {/* Progress */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs" style={{ color: LT }}>
                  <span>Progress toward target</span>
                  <span className="font-bold" style={{ color: O }}>{investment.progress}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-orange-100">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${investment.progress}%`, background: `linear-gradient(90deg, ${O}, #f97316)` }} />
                </div>
                <div className="flex justify-between text-[10px]" style={{ color: LT }}>
                  <span>Invested: ${fmt(investment.principal)}</span>
                  <span style={{ color: "#16a34a" }}>+${fmt(investment.current_balance - investment.principal)} earned</span>
                </div>
              </div>
            </div>

            {/* Growth log */}
            {investment.logs.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: MT }}>Balance History</p>
                <div className="max-h-36 space-y-1.5 overflow-y-auto">
                  {[...investment.logs].reverse().map((l) => (
                    <div key={l.id} className="flex items-center justify-between rounded-xl bg-[#fff7ed] px-4 py-2.5">
                      <div>
                        <span className="text-xs font-bold" style={{ color: O }}>+${fmt(l.amount_added)}</span>
                        {l.message && <span className="ml-2 text-[10px]" style={{ color: LT }}>{l.message}</span>}
                      </div>
                      <span className="text-[10px]" style={{ color: LT }}>{timeAgo(l.created_at)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {err && (
              <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <p className="text-xs text-red-600">{err}</p>
              </div>
            )}
            {ok && (
              <div className="flex gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                <CheckCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <p className="text-xs text-green-700">{ok}</p>
              </div>
            )}

            {canWithdraw ? (
              <button onClick={handleWithdraw} disabled={busy}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-green-600 py-4 text-sm font-bold text-white disabled:opacity-60">
                <Wallet className="h-4 w-4" />
                {busy ? "Processing…" : "Request Withdrawal →"}
              </button>
            ) : (
              <div className="rounded-xl bg-[#fff7ed] px-4 py-3 text-center text-xs" style={{ color: MT }}>
                Withdrawal unlocks when balance reaches <strong style={{ color: O }}>${fmt(investment.target_amount)}</strong>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Notifications Panel ──────────────────────────────────────────────────────
function NotifPanel({ notifications, unreadCount, onRead, onReadAll }: {
  notifications: VaultNotif[];
  unreadCount: number;
  onRead: (id: number) => void;
  onReadAll: () => void;
}) {
  const ICON_MAP: Record<string, React.ElementType> = {
    success: TrendingUp, alert: Trophy, warning: Shield, info: Bell,
  };
  const COLOR_MAP: Record<string, string> = {
    success: "#16a34a", alert: "#d97706", warning: "#dc2626", info: "#2563eb",
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="flex items-center justify-between border-b border-orange-100 bg-[#fff7ed] px-5 py-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4" style={{ color: O }} />
          <span className="text-sm font-bold" style={{ color: TX }}>Notifications</span>
          {unreadCount > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white"
              style={{ background: O }}>{unreadCount}</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={onReadAll}
            className="flex cursor-pointer items-center gap-1 text-[10px] font-medium uppercase tracking-wider transition-colors hover:text-[#ea580c]"
            style={{ color: LT }}>
            <CheckCheck className="h-3 w-3" /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12">
          <BellOff className="h-10 w-10 text-orange-100" />
          <p className="text-xs uppercase tracking-widest" style={{ color: LT }}>No notifications yet</p>
        </div>
      ) : (
        <div className="max-h-[460px] divide-y divide-orange-50 overflow-y-auto">
          {notifications.map((n) => {
            const color  = COLOR_MAP[n.type] ?? O;
            const NIcon  = ICON_MAP[n.type] ?? Bell;
            return (
              <div key={n.id}
                className={`relative flex gap-3 px-5 py-4 transition-colors hover:bg-[#fff7ed] ${!n.is_read ? "bg-orange-50/60" : ""}`}
                style={!n.is_read ? { borderLeft: `3px solid ${color}` } : undefined}>
                {!n.is_read && (
                  <span className="absolute right-4 top-4 h-2 w-2 rounded-full" style={{ background: color }} />
                )}
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: `${color}15` }}>
                  <NIcon className="h-3.5 w-3.5" style={{ color }} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-xs font-semibold leading-snug ${n.is_read ? "text-[#9a7a5a]" : "text-[#1a0a00]"}`}>
                      {n.title}
                    </p>
                    <span className="shrink-0 text-[10px]" style={{ color: LT }}>{timeAgo(n.created_at)}</span>
                  </div>
                  <p className={`mt-0.5 text-[11px] leading-relaxed ${n.is_read ? "text-[#c4956a]" : "text-[#78350f]"}`}>
                    {n.body}
                  </p>
                  {n.amount !== null && (
                    <span className="mt-1 inline-block text-xs font-bold" style={{ color }}>${fmt(n.amount)}</span>
                  )}
                </div>
                {!n.is_read && (
                  <button onClick={() => onRead(n.id)}
                    className="mt-1 shrink-0 cursor-pointer opacity-60 hover:opacity-100">
                    <X className="h-3.5 w-3.5" style={{ color: LT }} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main Dashboard View ──────────────────────────────────────────────────────
export default function DashboardView() {
  const { member, loading: authLoading } = useAuth({ require: true });
  const { data, loading, error, refresh, fundWallet, startInvestment, requestWithdrawal, markRead, markAllRead } = useDashboard();
  const [showFund, setShowFund] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "invest" | "notifications">("overview");

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: OL }}>
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-[#ea580c]" />
          <p className="text-xs font-mono uppercase tracking-widest" style={{ color: O }}>Checking credentials…</p>
        </div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: OL }}>
        <p className="text-xs font-mono uppercase tracking-widest" style={{ color: LT }}>Redirecting…</p>
      </div>
    );
  }

  const stats       = data?.stats;
  const investment  = data?.active_investment ?? null;
  const notifs      = data?.notifications ?? [];
  const unread      = stats?.unread_notifications ?? 0;
  const walletBal   = data?.user.wallet_balance ?? 0;

  const NAV_TABS = [
    { key: "overview",       label: "Overview",      icon: Home   },
    { key: "invest",         label: "Invest",        icon: TrendingUp },
    { key: "notifications",  label: "Notifications", icon: Bell, badge: unread },
  ] as const;

  return (
    <div className="min-h-screen" style={{ background: OL }}>
      <SiteHeader member={member} />

      {showFund && (
        <FundWalletModal
          onClose={() => setShowFund(false)}
          onSubmit={async (amount, method, provider, reference, proof) => {
            await fundWallet(amount, method, provider, reference, proof);
          }}
        />
      )}

      {/* ── Hero band ── */}
      <div className="border-b border-orange-200 bg-white px-4 pt-24 pb-0 md:px-8 md:pt-28">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-5">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.35em]" style={{ color: O }}>Member Dashboard</p>
              <h1 className="mt-1 font-display text-4xl md:text-5xl" style={{ color: TX }}>
                {member.name.split(" ")[0]}&apos;s Vault
              </h1>
              <p className="mt-1 text-xs" style={{ color: LT }}>{member.email}</p>
            </div>
            <div className="flex items-center gap-2.5">
              {/* Wallet balance chip */}
              <div className="hidden items-center gap-2 rounded-xl border border-orange-200 bg-[#fff7ed] px-4 py-2.5 sm:flex">
                <Wallet className="h-4 w-4" style={{ color: O }} />
                <div>
                  <p className="text-[9px] font-mono uppercase tracking-widest" style={{ color: LT }}>Wallet</p>
                  <p className="text-sm font-bold leading-none" style={{ color: TX }}>${fmt(walletBal)}</p>
                </div>
              </div>
              <button onClick={() => setShowFund(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm"
                style={{ background: `linear-gradient(135deg, ${O}, #c2410c)` }}>
                <Wallet className="h-4 w-4" /> Fund Wallet
              </button>
              <button onClick={refresh}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-orange-200 bg-white shadow-sm hover:bg-[#fff7ed]">
                <RefreshCw className="h-4 w-4" style={{ color: O }} />
              </button>
              <button onClick={async () => { await logoutMember(); window.location.href = "/"; }}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 shadow-sm hover:bg-red-100">
                <LogOut className="h-4 w-4 text-red-500" />
              </button>
            </div>
          </div>

          {/* Tab navigation */}
          <div className="flex gap-1">
            {NAV_TABS.map((tab) => (
              <button key={tab.key} type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex cursor-pointer items-center gap-2 rounded-t-xl px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-all ${
                  activeTab === tab.key
                    ? "bg-[#fff7ed] text-[#ea580c]"
                    : "text-[#9a7a5a] hover:text-[#1a0a00]"
                }`}>
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
                {"badge" in tab && tab.badge > 0 && (
                  <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                    style={{ background: O }}>{tab.badge}</span>
                )}
                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full" style={{ background: O }} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="mx-auto max-w-[1400px] px-4 py-8 md:px-8">

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
            <Shield className="h-4 w-4 text-red-500" />
            <p className="text-sm text-red-600">{error} — <button onClick={refresh} className="cursor-pointer underline">retry</button></p>
          </div>
        )}

        {loading && !data && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-white shadow-sm" />
            ))}
          </div>
        )}

        {/* ── OVERVIEW TAB ── */}
        {data && activeTab === "overview" && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Wallet Balance" value={`$${fmt(walletBal)}`} sub="Available to invest" icon={Wallet} color={O} />
              <StatCard label="Total Invested" value={`$${fmt(stats?.total_invested ?? 0)}`} sub="Lifetime deposits" icon={CircleDollarSign} color="#7c3aed" />
              <StatCard label="Total Earned" value={`$${fmt(stats?.total_earned ?? 0)}`} sub="From completed plans" icon={TrendingUp} color="#16a34a" />
              <StatCard label="Orders" value={String(stats?.orders_count ?? 0)} sub="All-time purchases" icon={Package} color="#0891b2" />
            </div>

            {/* Investment snapshot */}
            {investment && (
              <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#fff7ed] to-[#fef3e8] ring-1 ring-orange-200">
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: `${O}20` }}>
                      <TrendingUp className="h-6 w-6" style={{ color: O }} />
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider" style={{ color: LT }}>Active Investment</p>
                      <p className="text-2xl font-black" style={{ color: TX }}>${fmt(investment.current_balance)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="text-xs" style={{ color: LT }}>Progress</p>
                      <p className="font-bold" style={{ color: O }}>{investment.progress}%</p>
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: LT }}>Target</p>
                      <p className="font-bold" style={{ color: TX }}>${fmt(investment.target_amount)}</p>
                    </div>
                    <button onClick={() => setActiveTab("invest")}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                      style={{ background: O }}>
                      View <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="h-2 bg-orange-100">
                  <div className="h-full transition-all duration-700"
                    style={{ width: `${investment.progress}%`, background: `linear-gradient(90deg, ${O}, #f97316)` }} />
                </div>
              </div>
            )}

            {/* Quick links */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: MT }}>Quick Actions</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Marketplace",    href: "/products",             icon: KeyRound,   color: O       },
                  { label: "My Orders",      href: "/orders",               icon: Package,    color: "#0891b2"},
                  { label: "Digital Games",  href: "/marketplace/digital",  icon: CreditCard, color: "#7c3aed"},
                  { label: "Physical Games", href: "/marketplace/physical", icon: Flame,      color: "#16a34a"},
                ].map(({ label, href, icon: Icon, color }) => (
                  <Link key={href} href={href}
                    className="group flex items-center justify-between rounded-2xl bg-white px-4 py-4 shadow-sm ring-1 ring-black/5 transition-all hover:ring-orange-200 hover:shadow-md">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${color}12` }}>
                        <Icon className="h-4 w-4" style={{ color }} />
                      </div>
                      <span className="text-xs font-semibold" style={{ color: TX }}>{label}</span>
                    </div>
                    <ChevronRight className="h-4 w-4" style={{ color: LT }} />
                  </Link>
                ))}
              </div>
            </div>

            {/* Account card */}
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <div className="mb-4 flex items-center gap-2">
                <User className="h-4 w-4" style={{ color: O }} />
                <h3 className="text-sm font-bold" style={{ color: TX }}>Account Details</h3>
              </div>
              <div className="grid gap-y-4 gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Name",    value: data.user.name },
                  { label: "Email",   value: data.user.email },
                  { label: "Country", value: data.user.country ?? "—" },
                  {
                    label: "Status",
                    value: data.user.email_verified_at ? "✓ Email Verified" : "⚠ Email Unverified",
                    color: data.user.email_verified_at ? "#16a34a" : "#d97706",
                  },
                ].map(({ label, value, color: c }) => (
                  <div key={label}>
                    <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: LT }}>{label}</p>
                    <p className="text-sm font-medium" style={{ color: c ?? TX }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── INVEST TAB ── */}
        {data && activeTab === "invest" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <InvestmentPanel
              investment={investment}
              walletBalance={walletBal}
              onStart={startInvestment}
              onWithdraw={requestWithdrawal}
            />
            <NotifPanel
              notifications={notifs}
              unreadCount={unread}
              onRead={markRead}
              onReadAll={markAllRead}
            />
          </div>
        )}

        {/* ── NOTIFICATIONS TAB ── */}
        {data && activeTab === "notifications" && (
          <NotifPanel
            notifications={notifs}
            unreadCount={unread}
            onRead={markRead}
            onReadAll={markAllRead}
          />
        )}
      </div>
    </div>
  );
}
