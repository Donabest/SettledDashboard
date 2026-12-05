"use client";

import FloatingCard from "../components/floatingCard";
import LoginInvoicePreview from "../components/loginInvoicePreview";

import AuthHeader from "../components/AuthHeader";
import { useEffect, useState } from "react";
import { AuthValues } from "../types/types";
import LoginForm from "./loginForm";
import { API_URL } from "../services/apiFetch";

function Page() {
  const [values, setValues] = useState<AuthValues>({ email: "", password: "" });

  useEffect(() => {
    fetch(`${API_URL}/health`).catch(() => {});
  }, []);

  return (
    <section className="mx-auto min-h-dvh w-full max-w-6xl text-white">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border">
        <div className="flex min-h-dvh w-full flex-col justify-center px-5 py-10 font-unbounded sm:px-8 lg:px-6 lg:py-12 lg:pr-16">
          <div className="mx-auto w-full max-w-md">
            <AuthHeader isSignUp={false} />
            <LoginForm values={values} onChange={setValues} />
          </div>
        </div>
        <div className="relative hidden min-h-dvh items-center justify-center font-bricolage lg:flex">
          <LoginInvoicePreview values={values} />
          <FloatingCard />
        </div>
      </div>
    </section>
  );
}

export default Page;
