"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Gamepad2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { EDITORIAL_PLATES } from "@/data/vault-data";
import { getApiUrl, saveSession, setDashboardUnlocked } from "@/lib/auth";

interface AuthShowcaseProps {
  mode: "login" | "register";
}

const SHOWCASE_SLIDES = EDITORIAL_PLATES.slice(0, 5);

export function AuthShowcase({ mode }: AuthShowcaseProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextPath = searchParams.get("next") || "/";
  const intentLabel = searchParams.get("intent") || "";

  const [slideIdx, setSlideIdx] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const activeSlide = SHOWCASE_SLIDES[slideIdx];
  const isRegister = mode === "register";
  const passwordsMatch =
    password.length > 0 && password === passwordConfirmation;
  const passwordStrong = password.length >= 8;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (isRegister && password !== passwordConfirmation) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegister ? "/register" : "/login";
      const payload = isRegister
        ? {
            name: name.trim(),
            email: email.trim(),
            country: country.trim(),
            city: city.trim(),
            password,
            password_confirmation: passwordConfirmation,
          }
        : {
            email: email.trim(),
            password,
          };

      const response = await fetch(`${getApiUrl()}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const validationErrors = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : "";
        throw new Error(
          validationErrors ||
            result.message ||
            (isRegister ? "Registration failed." : "Invalid email or password.")
        );
      }

      const member = result.user ?? {
        name: name.trim() || email.split("@")[0],
        email: email.trim(),
        country: country.trim(),
        city: city.trim(),
      };

      saveSession(result.token, member);

      if (isRegister && result.requires_verification) {
        setAwaitingVerification(true);
        setSuccessMessage(
          "Verification email sent. Please open your inbox to activate your account."
        );
        return;
      }

      const isAdmin = member?.role === "admin";
      if (isAdmin) {
        setDashboardUnlocked(true);
      }

      setSuccessMessage(
        isAdmin
          ? "Admin clearance verified. Opening Admin Console..."
          : "Signed in successfully. Redirecting..."
      );

      window.setTimeout(() => {
        if (isAdmin) {
          router.push("/admin");
        } else {
          router.push(nextPath.startsWith("/") ? nextPath : "/");
        }
        router.refresh();
      }, 450);
    } catch (err) {
      if (err instanceof TypeError) {
        setErrorMessage(
          `Cannot reach GameVault API (${getApiUrl()}). Ensure the API server is running.`
        );
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : "Authentication failed."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    setErrorMessage("");
    setResending(true);
    try {
      const response = await fetch(`${getApiUrl()}/resend-verification`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Could not resend email.");
      }
      setSuccessMessage("A fresh verification email has been sent to your inbox.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not resend verification."
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="grid min-h-screen w-full bg-[#08080a] text-zinc-100 lg:grid-cols-2">
      {/* LEFT 50%: FULL-BLEED 4K GAME CINEMA PANEL */}
      <section className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-black lg:min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={`auth-vid-${activeSlide.id}`}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0 h-full w-full"
          >
            <video
              src={activeSlide.video}
              poster={activeSlide.image}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/50" />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:border-[#ea580c] hover:bg-black/70"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#ea580c]" />
            <span>Back to Home</span>
          </Link>

          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#ea580c] to-[#fb923c] text-white">
              <Gamepad2 className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight text-white">
              Game<span className="text-[#ea580c]">Vault</span>
            </span>
          </Link>
        </div>

        {/* Bottom Caption & Slide Dots */}
        <div className="relative z-10 px-6 pb-8 sm:px-10 sm:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={`auth-copy-${activeSlide.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ea580c]/40 bg-[#ea580c]/20 px-3 py-1 text-[11px] font-medium text-[#fdba74] backdrop-blur-md">
                {activeSlide.title}
              </span>
              <h2 className="mt-3 max-w-lg text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Verified Gaming Marketplace
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-300">
                Instant 4K PS5 &amp; PC digital editions, verified memberships,
                and pro gaming hardware delivered straight to your door.
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center gap-2">
            {SHOWCASE_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Show ${slide.title}`}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  idx === slideIdx
                    ? "w-8 bg-[#ea580c]"
                    : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* RIGHT 50%: EQUAL, BALANCED DARK GLASS AUTH FORM */}
      <section className="flex flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-14">
        <div className="w-full max-w-md">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.08] bg-[#111114] p-1.5">
            <Link
              href={
                intentLabel
                  ? `/login?next=${encodeURIComponent(nextPath)}&intent=${encodeURIComponent(intentLabel)}`
                  : `/login?next=${encodeURIComponent(nextPath)}`
              }
              className={`rounded-xl py-2.5 text-center text-xs font-semibold transition ${
                !isRegister
                  ? "bg-[#ea580c] text-white shadow-[0_6px_18px_rgba(234,88,12,0.35)]"
                  : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              Sign In
            </Link>
            <Link
              href={
                intentLabel
                  ? `/register?next=${encodeURIComponent(nextPath)}&intent=${encodeURIComponent(intentLabel)}`
                  : `/register?next=${encodeURIComponent(nextPath)}`
              }
              className={`rounded-xl py-2.5 text-center text-xs font-semibold transition ${
                isRegister
                  ? "bg-[#ea580c] text-white shadow-[0_6px_18px_rgba(234,88,12,0.35)]"
                  : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              Create Account
            </Link>
          </div>

          {intentLabel && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#ea580c]/30 bg-[#ea580c]/10 px-4 py-3 text-xs text-[#fdba74]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#ea580c]" />
              <span>
                {isRegister ? "Register" : "Sign in"} to access{" "}
                <strong className="text-white">{intentLabel}</strong>.
              </span>
            </div>
          )}

          {/* Heading */}
          <div className="mt-7">
            <h1 className="text-3xl font-semibold tracking-tight text-white">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              {isRegister
                ? "Enter your details below. We will send a verification link directly to your email."
                : "Sign in with your GameVault email and password."}
            </p>
          </div>

          {/* Awaiting Email Verification Screen (NO on-page verify button — inbox only) */}
          {awaitingVerification ? (
            <div className="mt-6 space-y-4 rounded-3xl border border-white/10 bg-[#111114] p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ea580c]/15 text-[#ea580c]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Check Your Email Inbox
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Verification link sent to {email}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-zinc-300">
                Your GameVault account for{" "}
                <strong className="text-white">
                  {city}, {country}
                </strong>{" "}
                has been created. Open your real email inbox (check Spam /
                Promotions if needed) and click the{" "}
                <strong className="text-[#fb923c]">
                  Verify Email &amp; Activate Membership
                </strong>{" "}
                button inside the email to activate your account.
              </p>

              {errorMessage && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                  {errorMessage}
                </div>
              )}

              {successMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                  {successMessage}
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={resending}
                  className="flex-1 cursor-pointer rounded-xl bg-[#ea580c] py-2.5 text-xs font-semibold text-white transition hover:bg-[#c2410c] disabled:opacity-55"
                >
                  {resending ? "Resending..." : "Resend Email"}
                </button>
                <Link
                  href="/login"
                  className="flex-1 rounded-xl border border-white/15 bg-white/[0.05] py-2.5 text-center text-xs font-medium text-zinc-200 transition hover:bg-white/10"
                >
                  Go to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {isRegister && (
                <>
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="mb-1.5 block text-xs font-medium text-zinc-300"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full rounded-xl border border-white/10 bg-[#111114] px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="auth-country"
                        className="mb-1.5 block text-xs font-medium text-zinc-300"
                      >
                        Country
                      </label>
                      <input
                        id="auth-country"
                        type="text"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="Nigeria"
                        className="w-full rounded-xl border border-white/10 bg-[#111114] px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-city"
                        className="mb-1.5 block text-xs font-medium text-zinc-300"
                      >
                        City
                      </label>
                      <input
                        id="auth-city"
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Abuja"
                        className="w-full rounded-xl border border-white/10 bg-[#111114] px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#111114] px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-xl border border-white/10 bg-[#111114] py-3 pr-11 pl-4 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-zinc-200"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {isRegister && (
                <div>
                  <label
                    htmlFor="auth-confirm"
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-confirm"
                      type={showConfirm ? "text" : "password"}
                      required
                      minLength={8}
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-xl border border-white/10 bg-[#111114] py-3 pr-11 pl-4 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#ea580c] focus:ring-2 focus:ring-[#ea580c]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-zinc-200"
                      aria-label={showConfirm ? "Hide password" : "Show password"}
                    >
                      {showConfirm ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center gap-4 text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 ${
                        passwordStrong ? "text-emerald-400" : "text-zinc-500"
                      }`}
                    >
                      <Check className="h-3 w-3" />8+ characters
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 ${
                        passwordsMatch ? "text-emerald-400" : "text-zinc-500"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                      Passwords match
                    </span>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                  {errorMessage}
                </div>
              )}

              {successMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                  {successMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#ea580c] py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(234,88,12,0.35)] transition hover:bg-[#c2410c] disabled:opacity-55"
              >
                <span>
                  {loading
                    ? isRegister
                      ? "Creating Account..."
                      : "Signing In..."
                    : isRegister
                      ? "Create Account"
                      : "Sign In"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#ea580c]" />
            <span>Protected by GameVault Encrypted Verification</span>
          </p>
        </div>
      </section>
    </main>
  );
}
