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
    <section className="max-w-6xl mx-auto text-white">
      <div className="grid grid-cols-2 gap-4 justify-between items-center divide-x divide-border">
        <div className="flex flex-col justify-center  min-h-dvh font-unbounded pr-16 py-7 ">
          <AuthHeader isSignUp={true} />
          <SignupForm values={values} onChange={setValues} />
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
