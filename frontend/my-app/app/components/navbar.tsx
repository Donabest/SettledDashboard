"use client";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ProfileMenu from "./profileMenu";
import { useClickOutside } from "../hooks/useClickOutside";
import type { User } from "../types/apiResponseType";
import ProfileAvatar from "./profileAvatar";

function Navbar({
  user,
  profileImageUrl,
  isProfileImageLoading = false,
  isMobileMenuOpen,
  onMobileMenuToggle,
}: {
  user?: User;
  profileImageUrl?: string | null;
  isProfileImageLoading?: boolean;
  isMobileMenuOpen: boolean;
  onMobileMenuToggle: () => void;
}) {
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
    <nav className="z-30 flex shrink-0 items-center justify-between gap-3 border-b border-border bg-secondary px-3 py-3 sm:px-5 md:px-8 lg:px-10">
      <div className="flex min-w-0 items-center gap-3 md:gap-8 lg:gap-12">
        <button
          type="button"
          onClick={onMobileMenuToggle}
          aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="dashboard-navigation"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-border text-white transition-colors hover:bg-white/5 md:hidden"
        >
          {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <div className="shrink-0 font-unbounded text-lg sm:text-xl md:text-2xl">
          <Link href="/">
            Sett<span className="text-primary">✓</span>ed
          </Link>
        </div>
        <div className="relative hidden md:block">
          <input
            type="text"
            ref={inputRef}
            className="w-56 rounded-sm border border-border py-1.5 pl-8 pr-4 outline-0 lg:w-72"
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
          <ProfileAvatar
            user={user}
            imageUrl={profileImageUrl}
            isImageLoading={isProfileImageLoading}
            className="h-9 w-9"
          />
          <span className="hidden min-w-0 flex-col items-start sm:flex">
            <span className="max-w-44 truncate text-sm font-medium text-white">
              {user?.name ?? "Account"}
            </span>
          </span>
          <ChevronDown size={15} className="text-muted" />
        </button>

        <ProfileMenu
          isProfile={isProfileMenuOpen}
          closeMenu={closeMenu}
          user={user}
          profileImageUrl={profileImageUrl}
          isProfileImageLoading={isProfileImageLoading}
        />
      </div>
    </nav>
  );
}

export default Navbar;
