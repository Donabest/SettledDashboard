"use client";

import { useEffect, useRef, useState } from "react";
import { FcGoogle } from "react-icons/fc";

type CodeResponse = { code?: string; error?: string };
type CodeClient = { requestCode(): void };
type GoogleIdentity = {
  accounts: {
    oauth2: {
      initCodeClient(options: {
        client_id: string;
        scope: string;
        ux_mode: "popup";
        redirect_uri: string;
        callback: (response: CodeResponse) => void;
        error_callback: (error: { type: string }) => void;
      }): CodeClient;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

function loadGoogleIdentity(): Promise<void> {
  if (window.google) return Promise.resolve();

  return new Promise((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );

    if (!script) {
      script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
    }

    const cleanup = () => {
      script?.removeEventListener("load", handleLoad);
      script?.removeEventListener("error", handleError);
    };
    const handleLoad = () => {
      cleanup();
      if (window.google) resolve();
      else reject(new Error("Google sign-in could not load."));
    };
    const handleError = () => {
      cleanup();
      reject(new Error("Google sign-in could not load."));
    };

    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });
    if (!script.parentElement) document.head.appendChild(script);
  });
}

export default function GoogleSignInButton({
  onAuthorizationCode,
  onError,
}: {
  onAuthorizationCode: (code: string) => void;
  onError: (message: string) => void;
}) {
  const codeClientRef = useRef<CodeClient | null>(null);
  const onCodeRef = useRef(onAuthorizationCode);
  const onErrorRef = useRef(onError);
  const [ready, setReady] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    onCodeRef.current = onAuthorizationCode;
  }, [onAuthorizationCode]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    loadGoogleIdentity()
      .then(() => {
        if (cancelled || !window.google) return;
        codeClientRef.current = window.google.accounts.oauth2.initCodeClient({
          client_id: clientId,
          scope: "openid email profile",
          ux_mode: "popup",
          redirect_uri: window.location.origin,
          callback: ({ code, error }) => {
            if (code) onCodeRef.current(code);
            else if (error)
              onErrorRef.current("Google sign-in was not completed.");
          },
          error_callback: () => {
            onErrorRef.current("Google sign-in popup could not be opened.");
          },
        });
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          onErrorRef.current(
            "Google sign-in is unavailable. Refresh to try again.",
          );
        }
      });

    return () => {
      cancelled = true;
      codeClientRef.current = null;
    };
  }, [clientId]);

  if (!clientId) return null;

  return (
    <button
      type="button"
      disabled={!ready}
      onClick={() => codeClientRef.current?.requestCode()}
      className="flex w-full items-center justify-center gap-3 border border-border bg-main px-4 py-3 text-sm text-white transition-colors cursor-pointer hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="flex size-7 items-center justify-center p-1">
        <FcGoogle size={20} />
      </span>
      <span>Continue with Google</span>
    </button>
  );
}
