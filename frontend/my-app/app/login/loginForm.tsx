"use client";

import {
  ChangeEvent,
  Dispatch,
  SetStateAction,
  useMemo,
  useState,
} from "react";
import FieldWrap from "../components/ui/fieldWrap";
import Link from "next/link";
import { loginValues } from "../types/types";
import { useLogin } from "../login/useLogin";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema } from "../lib/authSchema";
import { toFieldEroor } from "../helper/formError";
import { cn } from "../lib/utils";
import { saveAuthSession } from "../services/authSessions";

type AuthProps = {
  onChange: Dispatch<SetStateAction<loginValues>>;
  values: loginValues;
};

function LoginForm({ onChange, values }: AuthProps) {
  const { login, isLoading } = useLogin();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState<boolean>();
  const [submitted, setSubmitted] = useState<boolean>();

  const fieldErrors = useMemo(() => {
    const result = loginSchema.safeParse(values);
    return result.success ? {} : toFieldEroor(result.error);
  }, [values]);

  const errorFor = (field: string) =>
    submitted ? (fieldErrors as Record<string, string>)[field] : undefined;

  function showError(message: string) {
    setError(message);
    setTimeout(() => {
      setError("");
    }, 5000);
  }

  async function handleSubmit(e: ChangeEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitted(true);

    const result = loginSchema.safeParse(values);

    if (!result.success) return;

    try {
      const data = await login(result.data);
      if (!data.status || !data.token || !data.user) {
        throw new Error(data.message ?? "Incorrect email or password.");
      }
      saveAuthSession(data.token, data.user);
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  }
  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        <FieldWrap id="email" label="email" error={errorFor("email") ?? false}>
          <input
            value={values.email}
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="please enter your email"
            spellCheck={false}
            aria-invalid={!!errorFor("email")}
            className="border border-border p-3 text-sm outline-0 text-muted"
            onChange={(e) => onChange((v) => ({ ...v, email: e.target.value }))}
          />
        </FieldWrap>

        <FieldWrap
          id="password"
          label="password"
          error={errorFor("password") ?? false}
        >
          <span className="relative">
            <input
              value={values.password}
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="please enter your password"
              aria-invalid={!!errorFor("password")}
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

        <div className="text-end text-muted text-sm font-bricolage hover:text-white ">
          <Link href="/forgot-password">Forgot password?</Link>
        </div>

        {error && (
          <p
            role="alert"
            aria-live="polite"
            className="rounded-sm border border-[#b94c43]/30 bg-[#b94c43]/10 px-3.5 py-3 text-[13px] leading-5 text-[#ff9d94]"
          >
            {error}
          </p>
        )}
        <button
          disabled={isLoading}
          className={cn(
            "bg-primary p-3 w-full mt-2 cursor-pointer transition-all duration-150 hover:bg-primary/90",
            isLoading ? "cursor-not-allowed" : "cursor-pointer",
          )}
        >
          {isLoading ? "Processing..." : "Login"}
        </button>
      </form>

      <div className="text-center mt-6 text-muted text-sm">
        <p>
          New to Settled ?
          <span className="text-white/80 underline underline-offset-4 hover:text-white">
            <Link href="/signup"> Sign up</Link>
          </span>
        </p>
      </div>

      <div className="font-unbounded text-xl text-center mt-20 text-muted ">
        Sett<span className="text-primary">✓</span>ed
      </div>
    </>
  );
}

export default LoginForm;
