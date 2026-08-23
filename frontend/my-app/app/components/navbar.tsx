"use client";
import { Bell, Search, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

function Navbar() {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function handleInputSearch(e: KeyboardEvent) {
      if (e.ctrlKey && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleInputSearch);
    return () => document.removeEventListener("keydown", handleInputSearch);
  });

  return (
    <nav className="flex justify-between items-center bg-secondary px-16 py-4 shrink-0 border-b border-border">
      <div className="flex justify-center items-center gap-50">
        <div className="font-unbounded text-2xl">
          <Link href="/">
            Sett<span className="text-primary">✓</span>ed
          </Link>
        </div>
        <div className="relative">
          <input
            type="text"
            ref={inputRef}
            className="border border-border pl-8 px-4 py-1.5 w-85 rounded-sm outline-0"
          />
          <Search size={18} className="absolute top-2.5 left-3 text-gray-400" />
          <p className="absolute top-2.5 right-3 text-xs bg-gray-500/20 px-1.5 py-0.5 text-gray-400 rounded-sm backdrop-blur-2xl">
            Ctrl K
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Bell size={16} className="cursor-pointer" />
        <User size={16} className="cursor-pointer" />
      </div>
    </nav>
  );
}

export default Navbar;
