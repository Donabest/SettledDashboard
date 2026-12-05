"use client";

import { SquareArrowRightEnter, UserPlus } from "lucide-react";
import { cn } from "../lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import GoogleSignInButton from "./GoogleSignInButton";
import { googleAuthRequest } from "../services/authApi";
import { saveAuthSession } from "../services/authSessions";

const tabs = [
  { href: "/login", label: "Log in", icon: UserPlus },
  { href: "/signup", label: "Sign up", icon: SquareArrowRightEnter },
];

function AuthHeader({ isSignUp }: { isSignUp: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [googleError, setGoogleError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const googleErrorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeIndex = pathname.startsWith("/signup") ? 1 : 0;

  function clearGoogleError() {
    if (googleErrorTimer.current) clearTimeout(googleErrorTimer.current);
    googleErrorTimer.current = null;
    setGoogleError("");
  }

  function showGoogleError(message: string) {
    if (googleErrorTimer.current) clearTimeout(googleErrorTimer.current);
    setGoogleError(message);
    googleErrorTimer.current = setTimeout(() => {
      setGoogleError("");
      googleErrorTimer.current = null;
    }, 6000);
  }

  useEffect(
    () => () => {
      if (googleErrorTimer.current) clearTimeout(googleErrorTimer.current);
    },
    [],
  );

  async function handleGoogleAuthorizationCode(code: string) {
    setGoogleLoading(true);
    clearGoogleError();
    try {
      const response = await googleAuthRequest(code);
      saveAuthSession(response.token, response.user);
      router.replace("/");
    } catch (error) {
      showGoogleError(
        error instanceof Error ? error.message : "Google sign-in failed.",
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <>
      <div className="flex justify-center items-center gap-6 bg-border/10 w-fit mx-auto px-8 py-2 mb-6 text-sm  text-muted rounded-lg">
        {tabs.map((tab, i) => (
          <Link
            href={tab.href}
            key={i}
            className={cn(
              "flex justify-center items-center gap-2 cursor-pointer",
              i === activeIndex
                ? "bg-border/80 text-white/90 px-4 py-1.5 rounded-sm"
                : "text-muted ",
            )}
          >
            <tab.icon size={18} />
            {tab.label}
          </Link>
        ))}
      </div>

      <div className={cn("space-y-2", isSignUp ? "mb-5" : "mb-8")}>
        <h2 className="text-3xl sm:text-4xl ">
          {isSignUp ? "Create your account" : "Log in to Setled"}{" "}
        </h2>
        <p className="text-sm text-muted">
          {isSignUp
            ? "Send your first invoice in minutes."
            : "Pick up where your invoices left off."}
        </p>
      </div>
      {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
        <>
          <div
            className={googleLoading ? "pointer-events-none opacity-50" : ""}
            aria-busy={googleLoading}
          >
            <GoogleSignInButton
              onAuthorizationCode={handleGoogleAuthorizationCode}
              onError={showGoogleError}
            />
          </div>
          {googleError && (
            <p role="alert" className="mt-2 text-sm text-red-400">
              {googleError}
            </p>
          )}
          <div className="divider" role="separator">
            <span className="text-sm text-white/70">or use email</span>
          </div>
        </>
      )}
    </>
  );
}

export default AuthHeader;
