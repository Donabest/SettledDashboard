import Link from "next/link";
import type { ReactNode } from "react";

export function AuthRecoveryShell({ children }: { children: ReactNode }) {
  return (
    <section className="grid min-h-dvh place-items-center px-4 py-10 text-white">
      <div className="w-full max-w-md">
        <Link
          href="/login"
          className="mb-8 block text-center font-unbounded text-2xl"
        >
          Sett<span className="text-primary">✓</span>ed
        </Link>
        <div className="border border-border bg-card p-6 sm:p-8">
          {children}
        </div>
      </div>
    </section>
  );
}
