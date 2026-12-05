"use client";

import { useState } from "react";
import AuthHeader from "../components/AuthHeader";
import FloatingCard from "../components/floatingCard";
import LoginInvoicePreview from "../components/loginInvoicePreview";
import { signupValues } from "../types/types";
import SignupForm from "./signupForm";

function Page() {
  const [values, setValues] = useState<signupValues>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  return (
    <section className="mx-auto min-h-dvh w-full max-w-6xl text-white">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border">
        <div className="flex min-h-dvh w-full flex-col justify-center px-5 py-8 font-unbounded sm:px-8 lg:px-6 lg:py-10 lg:pr-16">
          <div className="mx-auto w-full max-w-md text-sm sm:text-base">
            <AuthHeader isSignUp={true} />
            <SignupForm values={values} onChange={setValues} />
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
