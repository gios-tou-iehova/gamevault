import { Suspense } from "react";
import { AuthShowcase } from "@/components/AuthShowcase";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0B0B0D] font-mono text-xs uppercase tracking-[0.25em] text-[#ea580c]">
          LOADING VAULT CLEARANCE...
        </div>
      }
    >
      <AuthShowcase mode="login" />
    </Suspense>
  );
}
