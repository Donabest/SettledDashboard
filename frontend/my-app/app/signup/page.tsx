"use client";

import { useState } from "react";
import AuthForm from "../components/AuthForm";
import AuthHeader from "../components/AuthHeader";
import FloatingCard from "../components/floatingCard";
import LoginInvoicePreview from "../components/loginInvoicePreview";
import { AuthValues } from "../types/types";

function Page() {
  const [values, setValues] = useState<AuthValues>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  return (
    <section className="max-w-6xl mx-auto text-white">
      <div className="grid grid-cols-2 gap-4 justify-between items-center divide-x divide-border">
        <div className="flex flex-col justify-center  min-h-dvh font-unbounded pr-16 py-7 ">
          <AuthHeader isSignUp={true} />
          <AuthForm isSignUp={true} values={values} onChange={setValues} />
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
