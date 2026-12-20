export interface VaultMember {
  id?: number;
  name: string;
  email: string;
  role?: string;
  country?: string | null;
  city?: string | null;
  email_verified_at?: string | null;
}

const TOKEN_KEY = "gamevault_token";
const USER_KEY = "gamevault_user";
const DASHBOARD_UNLOCK_KEY = "gamevault_dashboard_unlocked";
export const AUTH_EVENT = "gamevault:auth";

export function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredMember(): VaultMember | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as VaultMember;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: VaultMember): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.sessionStorage.removeItem(DASHBOARD_UNLOCK_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function isDashboardUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(DASHBOARD_UNLOCK_KEY) === "1";
}

export function setDashboardUnlocked(unlocked: boolean): void {
  if (typeof window === "undefined") return;
  if (unlocked) {
    window.sessionStorage.setItem(DASHBOARD_UNLOCK_KEY, "1");
  } else {
    window.sessionStorage.removeItem(DASHBOARD_UNLOCK_KEY);
  }
}

export async function verifyMemberCredentials(
  email: string,
  password: string
): Promise<{ ok: boolean; message: string }> {
  const token = getStoredToken();
  if (!token) {
    return { ok: false, message: "Your session has expired. Please sign in again." };
  }

  try {
    const res = await fetch(`${getApiUrl()}/verify-credentials`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success) {
      return {
        ok: false,
        message: data?.message || "Incorrect email or password.",
      };
    }
    return { ok: true, message: "Verified." };
  } catch {
    return { ok: false, message: "Could not reach verification server." };
  }
}

export async function verifyMemberSession(): Promise<VaultMember | null> {
  const token = getStoredToken();
  if (!token) return null;

  try {
    const res = await fetch(`${getApiUrl()}/me`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.status === 401) {
      clearSession();
      return null;
    }

    if (!res.ok) {
      return getStoredMember();
    }

    const data = await res.json();
    if (data?.user) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      return data.user as VaultMember;
    }
    return getStoredMember();
  } catch {
    // Keep cached session if API server is offline during frontend preview
    return getStoredMember();
  }
}

export async function logoutMember(): Promise<void> {
  const token = getStoredToken();
  if (token) {
    try {
      await fetch(`${getApiUrl()}/logout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    } catch {
      // Ignore network errors when clearing local session
    }
  }
  clearSession();
}
