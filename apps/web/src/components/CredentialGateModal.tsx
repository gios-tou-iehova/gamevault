"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Lock, LogOut, ShieldCheck, X } from "lucide-react";
import { verifyMemberCredentials } from "@/lib/auth";

export type CredentialGateMode = "dashboard" | "logout";

interface CredentialGateModalProps {
  mode: CredentialGateMode | null;
  defaultEmail?: string;
  onClose: () => void;
  onVerified: (mode: CredentialGateMode) => void | Promise<void>;
}

export default function CredentialGateModal({
  mode,
  defaultEmail = "",
  onClose,
  onVerified,
}: CredentialGateModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLogout = mode === "logout";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!mode) return;
    setError("");
    setSubmitting(true);

    const check = await verifyMemberCredentials(email || defaultEmail, password);
    if (!check.ok) {
      setError(check.message);
      setSubmitting(false);
      return;
    }

    setPassword("");
    setSubmitting(false);
    await onVerified(mode);
  }

  return (
    <AnimatePresence>
      {mode && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#111114] p-6 text-zinc-100 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                    isLogout
                      ? "bg-rose-500/15 text-rose-400"
                      : "bg-[#ea580c]/15 text-[#ea580c]"
                  }`}
                >
                  {isLogout ? (
                    <LogOut className="h-5 w-5" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {isLogout ? "Confirm Logout" : "Dashboard Security Check"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {isLogout
                      ? "Enter your email and password to sign out safely."
                      : "Re-enter your email and password to enter your dashboard."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl p-1.5 text-zinc-500 hover:bg-white/10 hover:text-white"
                aria-label="Close security modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400">
                  Account Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={defaultEmail || "you@example.com"}
                  required
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#08080a] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/25"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoFocus
                    className="w-full rounded-xl border border-white/10 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-zinc-600 focus:border-[#ea580c] focus:outline-none focus:ring-2 focus:ring-[#ea580c]/25"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`flex-1 cursor-pointer rounded-xl py-2.5 text-xs font-semibold text-white transition disabled:opacity-50 ${
                    isLogout
                      ? "bg-rose-600 hover:bg-rose-500"
                      : "bg-[#ea580c] hover:bg-[#c2410c]"
                  }`}
                >
                  {submitting
                    ? "Verifying..."
                    : isLogout
                      ? "Verify & Logout"
                      : "Unlock Dashboard"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
