"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import {
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  X,
} from "lucide-react";
import type { PlateTheme } from "@/data/vault-data";
import {
  AUTH_EVENT,
  getStoredMember,
  getStoredToken,
  isDashboardUnlocked,
  logoutMember,
  setDashboardUnlocked,
  type VaultMember,
} from "@/lib/auth";
import CredentialGateModal, {
  type CredentialGateMode,
} from "@/components/CredentialGateModal";

export interface SiteHeaderProps {
  bagCount?: number;
  onOpenBag?: () => void;
  activeTheme?: PlateTheme;
  member?: VaultMember | null;
  onLogout?: () => void;
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Digital", href: "/marketplace/digital" },
  { label: "Physical", href: "/marketplace/physical" },
  { label: "Cart", href: "/cart" },
  { label: "Orders", href: "/orders" },
];

export default function SiteHeader({
  bagCount = 0,
  onOpenBag,
  activeTheme,
  member: externalMember,
  onLogout,
}: SiteHeaderProps) {
  const router = useRouter();
  const [pathname, setPathname] = useState("");
  const [storedMember, setStoredMember] = useState<VaultMember | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [gateMode, setGateMode] = useState<CredentialGateMode | null>(null);

  const member = externalMember !== undefined ? externalMember : storedMember;

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const sync = () => {
      setPathname(window.location.pathname);
      setStoredMember(getStoredToken() ? getStoredMember() : null);
    };
    sync();
    window.addEventListener(AUTH_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const targetDashboardHref = member?.role === "admin" ? "/admin" : "/dashboard";

  const handleDashboardEntry = () => {
    setMobileOpen(false);
    if (!getStoredToken()) {
      router.push("/login?next=/dashboard");
      return;
    }
    if (isDashboardUnlocked()) {
      router.push(targetDashboardHref);
      return;
    }
    setGateMode("dashboard");
  };

  const handleLogoutTrigger = () => {
    setMobileOpen(false);
    setGateMode("logout");
  };

  const handleGateVerified = async (mode: CredentialGateMode) => {
    setGateMode(null);
    if (mode === "dashboard") {
      setDashboardUnlocked(true);
      router.push(targetDashboardHref);
      return;
    }
    if (mode === "logout") {
      if (onLogout) {
        onLogout();
      } else {
        await logoutMember();
        setStoredMember(null);
      }
      router.push("/");
    }
  };

  const hasHeroTheme = Boolean(activeTheme);
  const useDarkBar = isScrolled || !hasHeroTheme;
  const accentColor = "#ea580c";

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 w-full transition-all duration-300 ${
          useDarkBar
            ? "border-b border-white/[0.08] bg-[#0a0a0d]/90 backdrop-blur-xl"
            : "bg-gradient-to-b from-black/70 via-black/30 to-transparent"
        }`}
      >
        {/* Top scroll indicator */}
        <motion.div
          style={{ scaleX: smoothProgress, backgroundColor: accentColor }}
          className="h-[2px] w-full origin-left"
        />

        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="GameVault Home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#ea580c] to-[#fb923c] text-white shadow-[0_0_20px_rgba(234,88,12,0.4)] transition-transform group-hover:scale-105">
              <Gamepad2 className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Game<span className="text-[#ea580c]">Vault</span>
            </span>
          </Link>

          {/* Center Pill Navigation (5 Clean, Spacious Links — Zero Clutter) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] p-1 backdrop-blur-md lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-all ${
                    active
                      ? "bg-[#ea580c] text-white shadow-[0_4px_14px_rgba(234,88,12,0.35)]"
                      : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex shrink-0 items-center gap-2.5">
            {member ? (
              <div className="hidden items-center gap-2.5 sm:flex">
                {/* Single Clean Dashboard Button (Requires Email+Password Gate) */}
                <button
                  type="button"
                  onClick={handleDashboardEntry}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                    pathname === "/dashboard" || pathname === "/admin"
                      ? "border-[#ea580c] bg-[#ea580c]/20 text-[#fdba74]"
                      : "border-white/15 bg-white/[0.06] text-white hover:border-[#ea580c]/60 hover:bg-white/10"
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-[#ea580c]" />
                  <span>{member.name.split(" ")[0]} · Dashboard</span>
                </button>

                {/* Styled Logout Button (NOT "EXIT", with Button Background + Credential Gate) */}
                <button
                  type="button"
                  onClick={handleLogoutTrigger}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-600/20 px-4 py-2 text-xs font-semibold text-rose-200 transition-all hover:border-rose-500 hover:bg-rose-600 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2.5 sm:flex">
                <Link
                  href="/login"
                  className="rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/10 hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(234,88,12,0.35)] transition hover:bg-[#c2410c]"
                >
                  Join Vault
                </Link>
              </div>
            )}

            {/* Compact Bag Trigger on Landing Page */}
            {onOpenBag && (
              <button
                type="button"
                onClick={onOpenBag}
                className="relative inline-flex cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] p-2 text-white transition hover:border-[#ea580c] hover:text-[#ea580c]"
                aria-label="Open Vault Bag"
              >
                <ShoppingBag className="h-4 w-4" />
                {bagCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ea580c] px-1 text-[10px] font-bold text-white">
                    {bagCount}
                  </span>
                )}
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] p-2 text-white lg:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-white/10 bg-[#0d0d11]/95 backdrop-blur-xl lg:hidden"
            >
              <div className="space-y-1.5 px-4 py-4">
                {NAV_LINKS.map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-xl px-4 py-2.5 text-sm font-medium ${
                        active
                          ? "bg-[#ea580c] text-white"
                          : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                  {member ? (
                    <>
                      <button
                        type="button"
                        onClick={handleDashboardEntry}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] py-2.5 text-xs font-semibold text-white"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5 text-[#ea580c]" />
                        <span>Dashboard</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleLogoutTrigger}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-600/20 py-2.5 text-xs font-semibold text-rose-200"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl border border-white/15 bg-white/[0.05] py-2.5 text-center text-xs font-medium text-white"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl bg-[#ea580c] py-2.5 text-center text-xs font-semibold text-white"
                      >
                        Join Vault
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Email + Password Re-Verification Modal for Dashboard & Logout */}
      <CredentialGateModal
        key={`${gateMode || "closed"}-${member?.email || ""}`}
        mode={gateMode}
        defaultEmail={member?.email || ""}
        onClose={() => setGateMode(null)}
        onVerified={handleGateVerified}
      />
    </>
  );
}
