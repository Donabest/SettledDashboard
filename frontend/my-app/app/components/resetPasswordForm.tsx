"use client";

import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { resetPassword } from "../services/authApi";
import { saveAuthSession } from "../services/authSessions";

export default function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await resetPassword(token, {
        password,
        confirmPassword,
      });
      if (!response.token || !response.user) {
        throw new Error(
          "Your password was reset, but we couldn’t sign you in. Please log in.",
        );
      }
      saveAuthSession(response.token, response.user);
      router.replace("/");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "This reset link may have expired. Request a new one.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Link
        href="/login"
        className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-white"
      >
        <ArrowLeft size={14} />
        Back to log in
      </Link>
      <span className="mt-6 flex h-10 w-10 items-center justify-center border border-border bg-secondary text-primary">
        <LockKeyhole size={18} />
      </span>
      <h1 className="mt-5 font-unbounded text-2xl">Set a new password</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Choose a strong password with at least 8 characters.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          <span className="label">New password</span>
          <span className="relative block">
            <input
              required
              minLength={8}
              autoComplete="new-password"
              type={showPasswords ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              className="input rounded-none pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPasswords((shown) => !shown)}
              aria-label={showPasswords ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
            >
              {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </span>
        </label>
        <label className="block">
          <span className="label">Confirm new password</span>
          <input
            required
            minLength={8}
            autoComplete="new-password"
            type={showPasswords ? "text" : "password"}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Enter the password again"
            className="input rounded-none"
          />
        </label>
        {error && (
          <div
            role="alert"
            className="border border-rose-400/30 bg-rose-400/5 px-3 py-2.5 text-xs leading-5 text-rose-200"
          >
            <p>{error}</p>
            {/expired|invalid|reset link/i.test(error) && (
              <Link
                href="/forgot-password"
                className="mt-1 inline-block font-semibold text-white underline underline-offset-2"
              >
                Request a new reset link
              </Link>
            )}
          </div>
        )}
        <button
          type="submit"
          disabled={isSubmitting || password.length < 8 || !confirmPassword}
          className="flex w-full items-center justify-center gap-2 bg-primary px-4 py-3 text-sm font-semibold text-secondary transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            "Updating password…"
          ) : (
            <>
              <ShieldCheck size={16} />
              Reset password
            </>
          )}
        </button>
      </form>
    </>
  );
}
