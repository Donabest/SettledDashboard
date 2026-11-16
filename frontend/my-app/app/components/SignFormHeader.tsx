"use client";

import { SquareArrowRightEnter, UserPlus } from "lucide-react";
import { cn } from "../lib/utils";
import { useState } from "react";
import { redirect } from "next/navigation";

function SignFormHeader() {
  const [current, setCurrent] = useState("/login");

  const currentSide = "bg-border/80 text-white/90 px-4 py-1.5 rounded-sm";

  function switchCurrent(value: string) {
    setCurrent(value);
    redirect(value);
  }

  return (
    <div className="flex justify-center items-center gap-6 bg-border/10 w-fit mx-auto px-8 py-2 mb-6 text-sm  text-muted rounded-lg">
      <button
        className={cn(
          "flex justify-center items-center gap-2 cursor-pointer",
          current === "/login" && currentSide,
        )}
        onClick={() => switchCurrent("/login")}
      >
        <SquareArrowRightEnter size={18} />
        Login
      </button>
      <button
        className={cn(
          "flex justify-center items-center gap-2 cursor-pointer",
          current === "/signup" && currentSide,
        )}
        onClick={() => switchCurrent("/signup")}
      >
        <UserPlus size={18} />
        SignUp
      </button>
    </div>
  );
}

export default SignFormHeader;
