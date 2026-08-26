"use client";
import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ProfileMenu from "./profileMenu";
import { useClickOutside } from "../hooks/useClickOutside";

function Navbar() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  useEffect(() => {
    function handleInputSearch(e: KeyboardEvent) {
      if (e.ctrlKey && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleInputSearch);
    return () => document.removeEventListener("keydown", handleInputSearch);
  }, []);
  const ref = useClickOutside(closeMenu);

  function closeMenu() {
    setIsProfileMenuOpen(false);
  }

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
      <div className="relative" ref={ref}>
        <button
          onClick={() => setIsProfileMenuOpen((isOpen) => !isOpen)}
          aria-expanded={isProfileMenuOpen}
          aria-haspopup="menu"
          className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-left transition-colors cursor-pointer hover:bg-white/5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-secondary">
            JD
          </span>
          <span className="hidden text-sm font-medium sm:block">John Doe</span>
          <ChevronDown size={15} className="text-muted" />
        </button>

        {<ProfileMenu isProfile={isProfileMenuOpen} closeMenu={closeMenu} />}
      </div>
    </nav>
  );
}

export default Navbar;
