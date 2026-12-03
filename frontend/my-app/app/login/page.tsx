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
    <section className="max-w-6xl mx-auto text-white">
      <div className="grid grid-cols-2 gap-4 justify-between items-center divide-x divide-border">
        <div className="flex flex-col justify-center  min-h-dvh font-unbounded pr-16 pl-6 pt-20">
          <AuthHeader isSignUp={false} />
          <LoginForm values={values} onChange={setValues} />
        </div>
        <div className="relative font-bricolage">
          <LoginInvoicePreview values={values} />
          <FloatingCard />
        </div>
      </div>
    </section>
  );
}

export default Page;
