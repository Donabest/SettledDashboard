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
import { signupValues } from "../types/types";
import { Eye, EyeOff } from "lucide-react";
import { useSignup } from "./useSignup";
import { signupSchema } from "../lib/authSchema";
import { toFieldEroor } from "../helper/formError";
import { cn } from "../lib/utils";
import { saveAuthSession } from "../services/authSessions";

type AuthProps = {
  onChange: Dispatch<SetStateAction<signupValues>>;
  values: signupValues;
};

function SignupForm({ values, onChange }: AuthProps) {
  const { signup, isLoading } = useSignup();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState<boolean>();
  const [submitted, setSubmitted] = useState<boolean>();
  const [touched, setTouched] = useState<Record<string, boolean>>();

  function showError(message: string) {
    setError(message);
    setTimeout(() => {
      setError("");
    }, 5000);
  }

  const fieldErrors = useMemo(() => {
    const result = signupSchema.safeParse(values);
    return result.success ? {} : toFieldEroor(result.error);
  }, [values]);

  const errorFor = (field: string) =>
    submitted || touched?.[field]
      ? (fieldErrors as Record<string, string>)[field]
      : undefined;

  const touch = (field: string) => () =>
    setTouched((t) => ({ ...t, [field]: true }));

  async function handleSubmit(e: ChangeEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitted(true);

    const result = signupSchema.safeParse(values);

    if (!result.success) return;

    try {
      const data = await signup(result.data);
      saveAuthSession(data.token, data.user);
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  }
  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="w-full space-y-2">
        <FieldWrap
          id="name"
          label="full Name"
          error={errorFor("name") ?? false}
        >
          <input
            value={values.name}
            type="text"
            id="name"
            autoComplete="name"
            autoCapitalize="none"
            placeholder="please enter your full Name"
            className="w-full border border-border p-3 text-sm text-muted outline-0"
            aria-invalid={!!errorFor("name")}
            onBlur={touch("name")}
            onChange={(e) => onChange((v) => ({ ...v, name: e.target.value }))}
          />
        </FieldWrap>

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
            className="w-full border border-border p-3 text-sm text-muted outline-0"
            onBlur={touch("email")}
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
              autoComplete="new-password"
              aria-invalid={!!errorFor("password")}
              className="w-full border border-border p-3 text-sm outline-0 text-muted"
              onBlur={touch("password")}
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

        <FieldWrap
          id="confirmPassword"
          label="Confirm Password"
          error={errorFor("confirmPassword") ?? false}
        >
          <span className="relative">
            <input
              id="confirmPassword"
              value={values.confirmPassword}
              type={showPassword ? "text" : "password"}
              placeholder="please confirm your password"
              autoComplete="new-password"
              aria-invalid={!!errorFor("confirmPassword")}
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
          type="submit"
          disabled={isLoading}
          className={cn(
            "bg-primary p-3 w-full mt-2 transition-all duration-150 hover:bg-primary/90",
            isLoading ? "cursor-not-allowed" : "cursor-pointer",
          )}
        >
          {isLoading ? "Processing..." : "signup"}
        </button>
      </form>

      <div className="text-center mt-6 text-muted text-sm">
        <p>
          Already have an account ?
          <span className="text-white/80 underline underline-offset-4 hover:text-white">
            <Link href="/login"> Login</Link>
          </span>
        </p>
      </div>
    </>
  );
}

export default SignupForm;
