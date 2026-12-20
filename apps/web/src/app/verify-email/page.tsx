"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { getApiUrl, saveSession } from "@/lib/auth";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [status, setStatus] = useState<"verifying" | "verified" | "error">(
    token && email ? "verifying" : "error"
  );
  const [message, setMessage] = useState(
    token && email
      ? "Checking your GameVault verification token..."
      : "Missing verification token or email address."
  );
  const [memberLocation, setMemberLocation] = useState("");

  useEffect(() => {
    if (!token || !email) return;

    let active = true;
    fetch(`${getApiUrl()}/verify-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Verification failed.");
        }
        if (!active) return;
        if (data.token && data.user) {
          saveSession(data.token, data.user);
        }
        const loc = [data.user?.city, data.user?.country]
          .filter(Boolean)
          .join(", ");
        setMemberLocation(loc);
        setStatus("verified");
        setMessage(
          data.message ||
            "Email verified! You are now an official GameVault Member."
        );
      })
      .catch((err) => {
        if (!active) return;
        setStatus("error");
        setMessage(
          err instanceof Error ? err.message : "Could not verify email."
        );
      });

    return () => {
      active = false;
    };
  }, [email, token]);

  return (
    <main className="min-h-screen bg-[#fff7ed] px-6 pt-28 pb-16 text-[#1a0a00]">
      <SiteHeader />

      <div className="mx-auto mt-10 max-w-xl border-2 border-[#1a0a00] bg-white p-8 shadow-sm">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#ea580c]">
          GAMEVAULT // MEMBERSHIP VERIFICATION
        </p>

        <div className="mt-5 flex items-center gap-3">
          {status === "verifying" && (
            <Loader2 className="h-7 w-7 animate-spin text-[#ea580c]" />
          )}
          {status === "verified" && (
            <CheckCircle2 className="h-7 w-7 text-emerald-600" />
          )}
          {status === "error" && (
            <ShieldAlert className="h-7 w-7 text-red-600" />
          )}
          <h1 className="font-display text-4xl font-bold leading-none tracking-tight text-[#1a0a00]">
            {status === "verifying"
              ? "VERIFYING MEMBER PASS"
              : status === "verified"
                ? "MEMBERSHIP ACTIVATED"
                : "VERIFICATION FAILED"}
          </h1>
        </div>

        <p className="mt-4 font-serif text-xl font-semibold italic text-[#1a0a00]/80">
          {message}
        </p>

        {memberLocation && status === "verified" && (
          <p className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#ea580c]">
            VERIFIED ORIGIN // {memberLocation}
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 border-2 border-[#ea580c] bg-[#ea580c] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#1a0a00] hover:border-[#1a0a00]"
          >
            <span>ENTER MARKETPLACE</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 border-2 border-[#1a0a00] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#1a0a00] transition-colors hover:bg-[#1a0a00] hover:text-white"
          >
            HOME
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fff7ed] px-6 pt-28 font-bold text-[#1a0a00]">
          Loading verification...
        </div>
      }
    >
      <VerifyEmailInner />
    </Suspense>
  );
}
