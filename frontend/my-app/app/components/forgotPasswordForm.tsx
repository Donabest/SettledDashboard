"use client";

import { ArrowLeft, Mail, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { requestPasswordReset } from "../services/authApi";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We couldn’t send the reset email. Try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center border border-primary/30 bg-primary/10 text-primary">
          <MailCheck size={22} />
        </span>
        <h1 className="mt-5 font-unbounded text-2xl">Check your inbox</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          If an account exists for{" "}
          <span className="font-medium text-white">{email}</span>, a password
          reset link is on its way. The link expires in 10 minutes.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ArrowLeft size={15} />
          Back to log in
        </Link>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 block w-full text-xs text-muted hover:text-white"
        >
          Use a different email
        </button>
      </div>
    );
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
        <Mail size={18} />
      </span>
      <h1 className="mt-5 font-unbounded text-2xl">Forgot password?</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Enter the email address linked to your account and we’ll send you a
        reset link.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          <span className="label">Email address</span>
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="input rounded-none"
          />
        </label>
        {error && (
          <p
            role="alert"
            className="border border-rose-400/30 bg-rose-400/5 px-3 py-2.5 text-xs leading-5 text-rose-200"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting || !email.trim()}
          className="flex w-full items-center justify-center gap-2 bg-primary px-4 py-3 text-sm font-semibold text-secondary transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Sending link…" : "Send reset link"}
        </button>
      </form>
    </>
  );
}
