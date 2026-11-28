"use client";

import { Mail, MapPin, MoreHorizontal, Search, Users } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import PageHeader from "../components/pageHeader";
import { useGetAllClient } from "./useClient";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

function Page() {
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const limit = 8;
  const pathname = usePathname();

  function updateParams(update: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    update(params);
    params.set("page", "1");
    router.replace(`${pathName}?${params}`, { scroll: false });
  }

  function setSortBy(sort: string) {
    updateParams((p) => (sort ? p.set("sort", sort) : p.delete("sort")));
  }

  function setSearchFilter(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const term = value.trim().slice(0, 50);
      updateParams((p) =>
        term.length >= 2 ? p.set("search", term) : p.delete("search"),
      );
    }, 400);
  }

  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "";

  function goToPage(next: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const { getAllClients, isLoading, error, isFetching } = useGetAllClient({
    page,
    limit,
    search,
    sort,
  });

  const clients = useMemo(() => {
    return getAllClients?.clients ?? [];
  }, [getAllClients?.clients]);

  const [query, setQuery] = useState("");
  const filteredClients = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) return clients;

    return clients.filter((client) =>
      [client.name, client.email, client.address].some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      ),
    );
  }, [query, clients]);

  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-6">
        <PageHeader
          title="Relationship"
          currentPage="Clients"
          btnName="New Client"
          desc="Keep every client, invoice history, and relationship in one place."
        />
        <section className="mt-7 flex flex-col justify-between gap-4 rounded-sm border border-border bg-card p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-sky-400/10 text-sky-400">
              <Users size={18} />
            </span>
            <div>
              <p className="text-sm font-medium text-white">
                {clients.length} active clients
              </p>
              <p className="text-xs text-muted">
                Across {clients.length}
                invoices
              </p>
            </div>
          </div>
          <label className="relative w-full sm:w-80">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-sm border border-border bg-secondary py-2.5 pl-9 pr-3 text-sm outline-none placeholder:text-muted"
              placeholder="Search clients..."
              aria-label="Search clients"
            />
          </label>
        </section>

        <section className="mt-5 grid gap-4 cursor-pointer sm:grid-cols-2 xl:grid-cols-3">
          {(filteredClients ?? []).map((client) => (
            <article
              key={client.id}
              className="group rounded-sm border border-border bg-card p-5 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full text-xs font-bold text-white `}
                  >
                    {client.name}
                  </span>
                  <div>
                    <h2 className="font-medium text-white">{client.name}</h2>
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-primary">
                      <i className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Active
                    </span>
                  </div>
                </div>
                <button
                  className="rounded p-1 text-muted transition-colors hover:bg-white/5 hover:text-white"
                  aria-label={`Actions for ${client.name}`}
                >
                  <MoreHorizontal size={18} />
                </button>
              </div>

              <div className="mt-5 space-y-2.5 border-y border-border py-4 text-xs text-muted">
                <p className="flex items-center gap-2 truncate">
                  <Mail size={14} className="shrink-0 text-sky-400" />
                  {client.email}
                </p>
                <p className="flex items-center gap-2 truncate">
                  <MapPin size={14} className="shrink-0 text-sky-400" />
                  {client.address}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    Total billed
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {(client.invoices ?? []).reduce(
                      (sum, inv) => sum + Number(inv.total || 0),
                      0,
                    )}
                  </p>
                </div>
                <div className="border-l border-border pl-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    Invoices
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">2</p>
                </div>
              </div>
            </article>
          ))}
        </section>

        {!filteredClients.length && (
          <div className="mt-5 rounded-sm border border-dashed border-border py-16 text-center">
            <p className="text-sm font-medium text-white">No clients found</p>
            <p className="mt-1 text-xs text-muted">
              Try a different name, email, or location.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Page;
