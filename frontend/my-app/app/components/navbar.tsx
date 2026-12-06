"use client";
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import ProfileMenu from "./profileMenu";
import { useClickOutside } from "../hooks/useClickOutside";
import type { User } from "../types/apiResponseType";
import ProfileAvatar from "./profileAvatar";
import GlobalSearch from "./globalSearch";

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
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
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
          aria-label={
            isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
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
        <GlobalSearch />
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
