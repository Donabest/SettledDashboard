"use client";

import { usePathname, useRouter } from "next/navigation";
import Navbar from "../components/navbar";
import Sidebar from "../components/sidebar";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import {
  clearAuthSession,
  getAuthSession,
  subscribeToAuth,
} from "../services/authSessions";
import { useUser } from "../services/useUser";
import { useQueryClient } from "@tanstack/react-query";
import { Loader } from "lucide-react";
import { ApiError } from "../lib/ApiError";
import { useSettingImage } from "../Settings/useSettingImage";
import { useBackendKeepAlive } from "../services/useBackendKeepAlive";

type AuthState = "checking" | "guest" | "authenticated" | "error";

function getSessionErrorMessage(error: unknown): string {
  if (error instanceof TypeError)
    return "Failed to connect . Check your connection and try again.";
  if (error instanceof Error && error.message) return error.message;
  return "We couldn’t verify your session. Check your connection and try again.";
}

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const pathName = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];
  const isAuthPage =
    AUTH_ROUTES.includes(pathName) ||
    pathName.startsWith("/reset-password/") ||
    pathName.startsWith("/api/v1/reset-password/");
  const isPublicInvoice = pathName.startsWith("/Invoices/public/");

  const token = useSyncExternalStore<string | null | undefined>(
    subscribeToAuth,
    () => getAuthSession() ?? null,
    () => undefined,
  );

  useBackendKeepAlive(!isAuthPage && !isPublicInvoice);

  useEffect(() => {
    const visualViewport = window.visualViewport;
    let focusOutTimer: number | undefined;

    const syncViewportHeight = () => {
      const height = visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty(
        "--app-viewport-height",
        `${height}px`,
      );
    };

    const handleFocusOut = () => {
      window.clearTimeout(focusOutTimer);
      focusOutTimer = window.setTimeout(syncViewportHeight, 250);
    };

    syncViewportHeight();
    window.addEventListener("resize", syncViewportHeight);
    visualViewport?.addEventListener("resize", syncViewportHeight);
    document.addEventListener("focusout", handleFocusOut);

    return () => {
      window.clearTimeout(focusOutTimer);
      window.removeEventListener("resize", syncViewportHeight);
      visualViewport?.removeEventListener("resize", syncViewportHeight);
      document.removeEventListener("focusout", handleFocusOut);
      document.documentElement.style.removeProperty("--app-viewport-height");
    };
  }, []);

  const { getUser, error, refetch } = useUser(token);
  const { imageUrl: profileImageUrl, isLoading: isProfileImageLoading } = useSettingImage(
    "profile",
    Boolean(getUser?.photo),
    getUser?.updatedAt ?? getUser?.photo ?? "",
  );

  const isUnauthorized = error instanceof ApiError && error.status === 401;

  const authState: AuthState =
    token === undefined
      ? "checking"
      : token === null
        ? "guest"
        : getUser
          ? "authenticated"
          : error
            ? "error"
            : "checking";

  useEffect(() => {
    if (isPublicInvoice) return;
    if (authState === "guest" && !isAuthPage) router.replace("/login");
    if (authState === "authenticated" && isAuthPage) router.replace("/");
    if (authState === "error" && isUnauthorized) {
      clearAuthSession();
      queryClient.clear();
    }
  }, [
    authState,
    isAuthPage,
    isPublicInvoice,
    isUnauthorized,
    router,
    queryClient,
  ]);

  if (isPublicInvoice)
    return (
      <div className="h-full min-h-0 overflow-y-auto bg-main text-white">
        {children}
      </div>
    );

  if (isAuthPage)
    return <main className="h-full overflow-hidden ">{children}</main>;

  if (authState === "error" && !isUnauthorized) {
    return (
      <main className="grid h-full place-items-center bg-main text-white">
        <div className="space-y-4 text-center">
          <p className="text-sm text-muted">{getSessionErrorMessage(error)}</p>
          <button onClick={() => refetch()} className="bg-primary px-4 py-2">
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (authState !== "authenticated") {
    return (
      <main
        className="grid h-full place-items-center bg-main"
        aria-live="polite"
      >
        <div
          role="status"
          aria-label="Checking your session"
          className="text-white animate-spin"
        >
          <Loader />
        </div>
      </main>
    );
  }

  return (
    <main className="flex h-full min-w-0 flex-col overflow-hidden text-white">
      <Navbar
        user={getUser}
        profileImageUrl={profileImageUrl}
        isProfileImageLoading={isProfileImageLoading}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileMenuToggle={() => setIsMobileMenuOpen((open) => !open)}
      />
      <section className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
        <Sidebar
          user={getUser}
          profileImageUrl={profileImageUrl}
          isProfileImageLoading={isProfileImageLoading}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        />
        <Suspense
          fallback={<div aria-busy="true" className="min-w-0 flex-1 bg-main" />}
        >
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">{children}</div>
        </Suspense>
      </section>
    </main>
  );
}

export default ProtectedLayout;
