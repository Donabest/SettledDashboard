"use client";

import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";
import FieldWrap from "./ui/fieldWrap";
import Link from "next/link";
import { AuthValues } from "../types/types";
import { useLogin } from "../login/useLogin";
import { Eye, EyeOff } from "lucide-react";

type AuthProps = {
  isSignUp: boolean;
  onChange: Dispatch<SetStateAction<AuthValues>>;
  values: AuthValues;
};

function AuthForm({ isSignUp, onChange, values }: AuthProps) {
  const { login, isLoading } = useLogin();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState<boolean>();

  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const name = values.name?.trim();
  const email = values.email.trim().toLowerCase();
  const password = values.password ?? "";
  const confirmPassword = values.confirmPassword ?? "";

  function showError(message: string) {
    setError(message);
    setTimeout(() => {
      setError("");
    }, 5000);
  }

  async function handleSubmit(e: ChangeEvent<HTMLFormElement>) {
    e.preventDefault();

    const nextErrors: { email?: string; password?: string } = {};

    if (!email) nextErrors.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) nextErrors.password = "Enter your password.";

    setFieldErrors(nextErrors);

    setTimeout(() => {
      setFieldErrors({ email: "", password: "" });
    }, 5000);

    if (Object.keys(nextErrors).length > 0) return;

    try {
      const result = await login({ email, password });
      if (!result.status || !result.token || !result.user) {
        throw new Error(result.message ?? "Incorrect email or password.");
      }
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  }
  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        {isSignUp && (
          <FieldWrap id="fullName" label="full Name" error={false}>
            <input
              value={values.name}
              type="text"
              autoComplete="name"
              autoCapitalize="none"
              placeholder="please enter your full Name"
              className="border border-border p-3 text-sm outline-0 text-muted"
              onChange={(e) =>
                onChange((v) => ({ ...v, name: e.target.value }))
              }
            />
          </FieldWrap>
        )}
        <FieldWrap id="email" label="email" error={fieldErrors.email ?? false}>
          <input
            value={email}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="please enter your email"
            spellCheck={false}
            className="border border-border p-3 text-sm outline-0 text-muted"
            onChange={(e) => onChange((v) => ({ ...v, email: e.target.value }))}
          />
        </FieldWrap>

        <FieldWrap
          id="password"
          label="password"
          error={fieldErrors.password ?? false}
        >
          <span className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="please enter your password"
              className="w-full border border-border p-3 text-sm outline-0 text-muted"
              onChange={(e) =>
                onChange((v) => ({ ...v, password: e.target.value }))
              }
            />

            <button
              type="button"
              onClick={() => setShowPassword((pass) => !pass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-border "
            >
              {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </span>
        </FieldWrap>
        {isSignUp && (
          <FieldWrap id="confirmPassword" label="Confirm Password" error="">
            <span className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="please confirm your password"
                className="w-full border border-border p-3 text-sm outline-0 text-muted"
                onChange={(e) =>
                  onChange((v) => ({ ...v, confirmPassword: e.target.value }))
                }
              />

              <button
                type="button"
                onClick={() => setShowPassword((pass) => !pass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-border "
              >
                {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </span>
          </FieldWrap>
        )}

        {!isSignUp && (
          <div className="text-end text-muted text-sm font-bricolage hover:text-white ">
            <Link href="/">forget password ?</Link>
          </div>
        )}

        {error && (
          <p
            role="alert"
            aria-live="polite"
            className="rounded-sm border border-[#b94c43]/30 bg-[#b94c43]/10 px-3.5 py-3 text-[13px] leading-5 text-[#ff9d94]"
          >
            {error}
          </p>
        )}
        <button className="bg-primary p-3 w-full mt-2 cursor-pointer transition-all duration-150 hover:bg-primary/90">
          {isLoading ? "Processing..." : "Next"}
        </button>
      </form>

      <div className="text-center mt-6 text-muted text-sm">
        <p>
          {isSignUp ? "Already have an account ? " : "New to Settled ? "}
          <span className="text-white/80 underline underline-offset-4 hover:text-white">
            <Link href={isSignUp ? "/login" : "/signup"}>
              {isSignUp ? "Log in" : "Sign up"}
            </Link>
          </span>
        </p>
      </div>

      {!isSignUp && (
        <div className="font-unbounded text-xl text-center mt-20 text-muted ">
          Sett<span className="text-primary">✓</span>ed
        </div>
      )}
    </>
  );
}

export default AuthForm;
