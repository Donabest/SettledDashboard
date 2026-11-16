import { Dispatch, SetStateAction } from "react";
import FieldWrap from "./ui/fieldWrap";
import Link from "next/link";
import { AuthValues } from "../types/types";

function AuthForm({
  isSignUp,
  onChange,
  values,
}: {
  isSignUp: boolean;
  onChange: Dispatch<SetStateAction<AuthValues>>;
  values: AuthValues;
}) {
  return (
    <>
      <form noValidate className="space-y-2">
        {isSignUp && (
          <FieldWrap id="fullName" label="full Name">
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
        <FieldWrap id="email" label="email">
          <input
            value={values.email}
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

        <FieldWrap id="password" label="password">
          <input
            type="password "
            placeholder="please enter your password"
            className="border border-border p-3 text-sm outline-0 text-muted"
          />
        </FieldWrap>
        {isSignUp && (
          <FieldWrap id="confirmPassword" label="Confirm Password">
            <input
              type="confirmPassword "
              placeholder="please confirm your password"
              className="border border-border p-3 text-sm outline-0 text-muted"
            />
          </FieldWrap>
        )}

        {!isSignUp && (
          <div className="text-end text-muted text-sm font-bricolage hover:text-white ">
            <Link href="/">forget password ?</Link>
          </div>
        )}
        <button className="bg-primary p-3 w-full mt-2 cursor-pointer transition-all duration-150 hover:bg-primary/90">
          Next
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
