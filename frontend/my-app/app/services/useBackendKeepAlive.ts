"use client";

import { useEffect } from "react";
import { API_URL } from "./apiFetch";

const KEEP_ALIVE_INTERVAL_MS = 10 * 60 * 1000;

export function useBackendKeepAlive(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !API_URL) return;

    // The API base includes /api/v1, but Express serves health at the root.
    const healthUrl = `${API_URL.replace(/\/api\/v1\/?$/i, "")}/health`;
    let requestInFlight = false;

    function pingBackend() {
      if (requestInFlight) return;
      requestInFlight = true;

      void fetch(healthUrl, { cache: "no-store" })
        .catch(() => {})
        .finally(() => {
          requestInFlight = false;
        });
    }

    function pingWhenVisible() {
      if (document.visibilityState === "visible") pingBackend();
    }

    pingBackend();
    const interval = window.setInterval(
      pingBackend,
      KEEP_ALIVE_INTERVAL_MS,
    );
    document.addEventListener("visibilitychange", pingWhenVisible);
    window.addEventListener("focus", pingBackend);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", pingWhenVisible);
      window.removeEventListener("focus", pingBackend);
    };
  }, [enabled]);
}
