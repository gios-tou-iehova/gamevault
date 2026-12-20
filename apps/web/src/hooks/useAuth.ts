"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  verifyMemberSession,
  getStoredMember,
  getStoredToken,
  AUTH_EVENT,
  type VaultMember,
} from "@/lib/auth";

interface UseAuthOptions {
  /** If true, redirect to /login when not authenticated */
  require?: boolean;
}

export function useAuth({ require = false }: UseAuthOptions = {}) {
  const router = useRouter();
  const [member, setMember] = useState<VaultMember | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const cached = getStoredMember();
      if (cached) setMember(cached);           // show something immediately

      const verified = await verifyMemberSession();
      if (cancelled) return;

      if (!verified) {
        setMember(null);
        setLoading(false);
        if (require) {
          router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        }
        return;
      }

      setMember(verified);
      setLoading(false);
    }

    init();

    const onAuth = () => {
      const m = getStoredToken() ? getStoredMember() : null;
      setMember(m);
    };
    window.addEventListener(AUTH_EVENT, onAuth);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_EVENT, onAuth);
    };
  }, [require, router]);

  return { member, loading };
}
