"use client";

import { useCallback, useState } from "react";
import { MoreHorizontal, type LucideIcon } from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";

export type TableRowAction = {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  disabled?: boolean;
  variant?: "default" | "danger";
};

export default function TableRowActionMenu({
  label,
  actions,
  disabledMessage,
}: {
  label: string;
  actions: TableRowAction[];
  disabledMessage?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = useCallback(() => setIsOpen(false), []);
  const menuRef = useClickOutside(closeMenu, isOpen);

  return (
    <div ref={menuRef} className="relative inline-flex justify-center">
      <button
        type="button"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex h-8 w-8 items-center justify-center border border-transparent text-muted transition-colors hover:border-border hover:bg-white/5 hover:text-white"
      >
        <MoreHorizontal size={17} />
      </button>
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-9 z-30 w-48 border border-border bg-card p-1 shadow-xl"
        >
          {actions.map(({ label: actionLabel, icon: Icon, onSelect, disabled, variant }) => (
            <button
              key={actionLabel}
              type="button"
              role="menuitem"
              disabled={disabled}
              onClick={() => {
                closeMenu();
                onSelect();
              }}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40 ${variant === "danger" ? "text-red-300 hover:bg-red-400/10" : "text-white/85 hover:text-white"}`}
            >
              <Icon size={14} className={variant === "danger" ? "" : "text-muted"} />
              {actionLabel}
            </button>
          ))}
          {disabledMessage && (
            <p className="border-t border-border px-3 py-2 text-[10px] leading-4 text-muted">
              {disabledMessage}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
