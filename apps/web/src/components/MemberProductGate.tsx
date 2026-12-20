"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { getStoredToken } from "@/lib/auth";

interface MemberProductGateProps {
  slug: string;
  productName: string;
  children: React.ReactNode;
}

export default function MemberProductGate({
  slug,
  productName,
  children,
}: MemberProductGateProps) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      const next = `/products/${encodeURIComponent(slug)}`;
      router.replace(
        `/register?next=${encodeURIComponent(next)}&intent=${encodeURIComponent(productName)}`
      );
      return;
    }
    Promise.resolve().then(() => setAuthorized(true));
  }, [productName, router, slug]);

  if (!authorized) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#111114] p-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ea580c]/15 text-[#ea580c]">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-white">
          Members-Only Access
        </h2>
        <p className="mt-1 max-w-md text-sm text-zinc-400">
          Sign in or register as a GameVault member to inspect and acquire{" "}
          <span className="font-medium text-white">{productName}</span>.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
