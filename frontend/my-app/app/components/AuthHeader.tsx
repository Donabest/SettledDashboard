"use client";

import { SquareArrowRightEnter, UserPlus } from "lucide-react";
import { cn } from "../lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FcGoogle } from "react-icons/fc";

const tabs = [
  { href: "/login", label: "Log in", icon: UserPlus },
  { href: "/signup", label: "Sign up", icon: SquareArrowRightEnter },
];

function AuthHeader({ isSignUp }: { isSignUp: boolean }) {
  const pathname = usePathname();
  const activeIndex = pathname.startsWith("/signup") ? 1 : 0;

  return (
    <>
      <div className="flex justify-center items-center gap-6 bg-border/10 w-fit mx-auto px-8 py-2 mb-6 text-sm  text-muted rounded-lg">
        {tabs.map((tab, i) => (
          <Link
            href={tab.href}
            key={i}
            className={cn(
              "flex justify-center items-center gap-2 cursor-pointer",
              i === activeIndex
                ? "bg-border/80 text-white/90 px-4 py-1.5 rounded-sm"
                : "text-muted ",
            )}
          >
            <tab.icon size={18} />
            {tab.label}
          </Link>
        ))}
      </div>

      <div className={cn("space-y-2", isSignUp ? "mb-5" : "mb-8")}>
        <h2 className=" text-4xl">
          {isSignUp ? "Create your account" : "Log in to Setled"}{" "}
        </h2>
        <p className="text-sm text-muted">
          {isSignUp
            ? "Send your first invoice in minutes."
            : "Pick up where your invoices left off."}
        </p>
      </div>
      <button className="flex justify-center items-center gap-4 border border-border w-full p-3 cursor-pointer hover:bg-border/20 transition-all duration-200 ease-in-out">
        <FcGoogle size={25} />
        <span>Continue with Google</span>
      </button>
      <div className="divider" role="separator">
        <span className="text-sm text-white/70">or use email</span>
      </div>
    </>
  );
}

export default AuthHeader;
