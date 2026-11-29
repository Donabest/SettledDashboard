"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Loader,
  Mail,
  Search,
  Users,
  X,
} from "lucide-react";
import type { clientType } from "../types/clientType";
import { useClickOutside } from "../hooks/useClickOutside";

type ClientPickerProps = {
  clients: clientType[];
  isLoading: boolean;
  onSelect: (clientId: string) => void;
  onClear: () => void;
  selectedClientId?: string;
  selectedClientName?: string;
};

export default function ClientPicker({
  clients,
  isLoading,
  onSelect,
  onClear,
  selectedClientId,
  selectedClientName,
}: ClientPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const close = useCallback(() => setOpen(false), []);
  const ref = useClickOutside(close, open);

  const filteredClients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return clients;
    return clients.filter(
      (client) =>
        client.name.toLowerCase().includes(term) ||
        client.email.toLowerCase().includes(term),
    );
  }, [clients, search]);

  return (
    <div ref={ref} className="relative w-full sm:w-64">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-3 border border-border bg-card px-3 py-2.5 text-left text-xs text-white transition-colors hover:bg-white/5"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Users size={15} className="shrink-0 text-muted" />
          <span className="truncate">
            {selectedClientId
              ? selectedClientName ??
                clients.find((client) => client.id === selectedClientId)?.name ??
                "Selected client"
              : isLoading
                ? "Loading clients..."
                : "Load saved client"}
          </span>
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-1 w-full border border-border bg-card">
          <label className="relative block border-b border-border p-2.5">
            <Search
              size={14}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search clients..."
              aria-label="Search saved clients"
              className="w-full border border-border bg-secondary py-2 pl-8 pr-3 text-xs text-white outline-none placeholder:text-muted focus:border-border focus:ring-0"
            />
          </label>

          {selectedClientId && (
            <button
              type="button"
              onClick={() => {
                onClear();
                setSearch("");
                close();
              }}
              className="flex w-full items-center gap-2 border-b border-border px-3 py-2.5 text-left text-xs text-muted transition-colors hover:bg-white/5 hover:text-white"
            >
              <X size={13} /> Clear selected client
            </button>
          )}
          <div
            role="listbox"
            aria-label="Saved clients"
            className="dashboard-scrollbar max-h-56 overflow-y-auto p-1"
          >
            {isLoading ? (
              <p className="flex items-center justify-center gap-2 px-3 py-5 text-xs text-muted">
                <Loader size={14} className="animate-spin" /> Loading clients
              </p>
            ) : filteredClients.length === 0 ? (
              <p className="px-3 py-5 text-center text-xs text-muted">
                {clients.length === 0 ? "No saved clients yet." : "No matching clients."}
              </p>
            ) : (
              filteredClients.map((client) => (
                <button
                  type="button"
                  role="option"
                  aria-selected={client.id === selectedClientId}
                  key={client.id}
                  onClick={() => {
                    onSelect(client.id);
                    setSearch("");
                    close();
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-white/5 focus:bg-white/5 focus:outline-none"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary text-[10px] font-semibold uppercase text-muted">
                    {client.name.trim().charAt(0) || "?"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-white">
                      {client.name}
                    </span>
                    <span className="mt-1 flex items-center gap-1 truncate text-[10px] text-muted">
                      <Mail size={11} className="shrink-0" /> {client.email}
                    </span>
                  </span>
                  <Check
                    size={14}
                    className={`shrink-0 text-primary ${client.id === selectedClientId ? "opacity-100" : "opacity-0"}`}
                  />
                </button>
              ))
            )}
          </div>
          {!isLoading && clients.length > 0 && (
            <div className="border-t border-border px-3 py-2 text-[10px] text-muted">
              {filteredClients.length} of {clients.length} clients
            </div>
          )}
        </div>
      )}
    </div>
  );
}
