"use client";

import { useCallback, useMemo, useState, useId } from "react";
import { Check, ChevronDown, Landmark, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";

export type SearchableSelectOption = {
  value: string;
  label: string;
  description?: string;
};

type SearchableSelectProps = {
  options: SearchableSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  ariaLabel: string;
  icon?: LucideIcon;
  isLoading?: boolean;
  disabled?: boolean;
  itemLabel?: string;
};

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder = "Search...",
  emptyMessage = "No matching options.",
  ariaLabel,
  icon: OptionIcon = Landmark,
  isLoading = false,
  disabled = false,
  itemLabel = "options",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const listboxId = useId();
  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);
  const rootRef = useClickOutside(close, open);
  const selectedOption = options.find((option) => option.value === value);
  const filteredOptions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return options;
    return options.filter(
      (option) =>
        option.label.toLocaleLowerCase().includes(query) ||
        option.description?.toLocaleLowerCase().includes(query),
    );
  }, [options, search]);

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-controls={listboxId}
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-3 border border-border bg-secondary px-3 py-3 text-left text-xs text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <OptionIcon size={15} className="shrink-0 text-muted" />
          <span className="min-w-0">
            <span className="block truncate font-medium">
              {selectedOption?.label ?? placeholder}
            </span>
            {selectedOption?.description && (
              <span className="mt-0.5 block truncate text-[10px] text-muted">
                {selectedOption.description}
              </span>
            )}
          </span>
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 border border-border bg-card">
          <label className="relative block border-b border-border p-2.5">
            <Search
              size={14}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={`Search ${ariaLabel.toLocaleLowerCase()}`}
              className="w-full border border-border bg-secondary py-2 pl-8 pr-3 text-xs text-white outline-none placeholder:text-muted focus:border-border focus:ring-0"
            />
          </label>
          <div
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className="dashboard-scrollbar max-h-60 overflow-y-auto p-1"
          >
            {isLoading ? (
              <p className="px-3 py-5 text-center text-xs text-muted">
                Loading options...
              </p>
            ) : filteredOptions.length === 0 ? (
              <p className="px-3 py-5 text-center text-xs text-muted">
                {emptyMessage}
              </p>
            ) : (
              filteredOptions.map((option) => {
                const selected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(option.value);
                      close();
                    }}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-white/5 focus:bg-white/5 focus:outline-none"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center border border-border bg-secondary text-muted">
                      <OptionIcon size={14} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-white">
                        {option.label}
                      </span>
                      {option.description && (
                        <span className="mt-1 block truncate text-[10px] text-muted">
                          {option.description}
                        </span>
                      )}
                    </span>
                    <Check
                      size={14}
                      className={`shrink-0 text-primary ${selected ? "opacity-100" : "opacity-0"}`}
                    />
                  </button>
                );
              })
            )}
          </div>
          <div className="border-t border-border px-3 py-2 text-[10px] text-muted">
            {filteredOptions.length} {itemLabel}
            {filteredOptions.length === 1 ? "" : "s"}
          </div>
        </div>
      )}
    </div>
  );
}
