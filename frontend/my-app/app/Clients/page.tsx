"use client";

import {
  Loader,
  Mail,
  MapPin,
  Eye,
  Pencil,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import PageHeader from "../components/pageHeader";
import { useGetAllClient } from "./useClient";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { formatMoney, initials } from "../utils/format";
import NavigationButton from "../components/navigationButtons";
import { cn } from "../lib/utils";
import { avatarColor } from "../utils/avatarColorPalette";
import ClientModal from "../components/clientModal";
import type { ClientFormValues } from "../components/clientModal";
import { useCreateClient } from "./useCreateClient";
import TableRowActionMenu from "../components/tableRowActionMenu";
import ClientDeleteDialog from "../components/clientDeleteDialog";
import ClientDetailsDialog from "../components/clientDetailsDialog";
import { useClientActions } from "./useClientActions";
import type { clientType } from "../types/clientType";
import { useActionFeedback } from "../context/actionFeedback";

function Page() {
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<clientType | null>(null);
  const [modalVersion, setModalVersion] = useState(0);
  const [clientToDelete, setClientToDelete] = useState<clientType | null>(null);
  const [clientToView, setClientToView] = useState<clientType | null>(null);
  const [createError, setCreateError] = useState("");
  const { createClient, isCreating } = useCreateClient();
  const { updateClient, isUpdating, deleteClient, isDeleting } =
    useClientActions();
  const { notify } = useActionFeedback();
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const limit = 9;

  function openClientCreateModal() {
    setCreateError("");
    setSelectedClient(null);
    setModalVersion((version) => version + 1);
    setIsClientModalOpen(true);
  }

  function openClientEditModal(client: clientType) {
    setCreateError("");
    setSelectedClient(client);
    setModalVersion((version) => version + 1);
    setIsClientModalOpen(true);
  }

  async function submitClient(values: ClientFormValues) {
    setCreateError("");
    try {
      if (selectedClient) {
        await updateClient({ id: selectedClient.id, values });
      } else {
        await createClient(values);
      }
      setIsClientModalOpen(false);
      setSelectedClient(null);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Couldn't save this client.",
      );
    }
  }

  async function confirmDeleteClient() {
    if (!clientToDelete) return;
    try {
      await deleteClient(clientToDelete.id);
      setClientToDelete(null);
    } catch (err) {
      notify({
        tone: "error",
        title: "Couldn't delete client",
        description:
          err instanceof Error
            ? err.message
            : "This client may still be linked to invoices.",
      });
    }
  }

  function updateParams(update: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    update(params);
    params.set("page", "1");
    router.replace(`${pathName}?${params}`, { scroll: false });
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

  const { getAllClients, isLoading, error, isFetching } = useGetAllClient({
    page,
    limit,
    search,
  });

  const clients = useMemo(() => {
    return getAllClients?.clients ?? [];
  }, [getAllClients?.clients]);

  const meta = getAllClients?.meta;

  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto p-3 font-grotesk sm:p-4">
      <div className="mx-auto max-w-7xl py-3 sm:py-6">
        <PageHeader
          title="Relationship"
          currentPage="Clients"
          btnName="New Client"
          desc="Keep every client, invoice history, and relationship in one place."
          change={openClientCreateModal}
        />
        <ClientModal
          key={modalVersion}
          open={isClientModalOpen}
          onClose={() => {
            setIsClientModalOpen(false);
            setSelectedClient(null);
          }}
          onSubmit={submitClient}
          initialValues={
            selectedClient
              ? {
                  name: selectedClient.name,
                  email: selectedClient.email,
                  phone: selectedClient.phone,
                  address: selectedClient.address,
                  city: selectedClient.city ?? "",
                  country: selectedClient.country,
                }
              : undefined
          }
          isSubmitting={isCreating || isUpdating}
          error={createError}
        />
        {clientToDelete && (
          <ClientDeleteDialog
            client={clientToDelete}
            isDeleting={isDeleting}
            onClose={() => setClientToDelete(null)}
            onConfirm={confirmDeleteClient}
          />
        )}
        {clientToView && (
          <ClientDetailsDialog
            client={clientToView}
            onClose={() => setClientToView(null)}
            onEdit={() => {
              const client = clientToView;
              setClientToView(null);
              openClientEditModal(client);
            }}
          />
        )}
        <section className="mt-7 flex flex-col justify-between gap-4 rounded-sm border border-border bg-card p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-sky-400/10 text-sky-400">
              <Users size={18} />
            </span>
            <div>
              <p className="text-sm font-medium text-white">
                {meta?.total} active clients
              </p>
              <p className="text-xs text-muted">
                Across {meta?.totalClientsInvoices} invoices
              </p>
            </div>
          </div>
          <label className="relative w-full sm:w-80">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              key={search}
              defaultValue={search}
              onChange={(event) => setSearchFilter(event.target.value)}
              className="w-full rounded-sm border border-border bg-secondary py-2.5 pl-9 pr-3 text-sm outline-none placeholder:text-muted"
              placeholder="Search clients..."
              aria-label="Search clients"
            />
          </label>
        </section>

        <section
          className={cn(
            "mt-5 grid gap-4 cursor-pointer sm:grid-cols-2 xl:grid-cols-3",
            isFetching && "opacity-60",
          )}
        >
          {isLoading ? (
            <div className=" py-16 col-span-4 flex justify-center align-center text-center border border-border bg-card text-white">
              <Loader className="animate-spin " />
            </div>
          ) : error ? (
            <p className="py-16 col-span-4 text-center text-sm text-red-400 border border-border bg-card ">
              Couldn&apos;t load clients. {error.message}
            </p>
          ) : clients.length === 0 ? (
            <p className="py-16 col-span-4 text-center text-sm text-muted border border-border bg-card">
              No Client yet. Create your first one to see it here.
            </p>
          ) : (
            (clients ?? []).map((client) => (
              <article
                key={client.id}
                className="group rounded-sm border border-border bg-card p-5 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-full text-xs font-bold text-white ",
                        avatarColor(client.id),
                      )}
                    >
                      {initials(client.name)}
                    </span>
                    <div>
                      <h2 className="font-medium text-white">{client.name}</h2>
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-primary">
                        <i className="h-1.5 w-1.5 rounded-full bg-primary" />
                        Active
                      </span>
                    </div>
                  </div>
                  <TableRowActionMenu
                    label={`client ${client.name}`}
                    actions={[
                      {
                        label: "View client",
                        icon: Eye,
                        onSelect: () => setClientToView(client),
                      },
                      {
                        label: "Edit client",
                        icon: Pencil,
                        onSelect: () => openClientEditModal(client),
                      },
                      {
                        label: "Delete client",
                        icon: Trash2,
                        variant: "danger",
                        onSelect: () => setClientToDelete(client),
                      },
                    ]}
                  />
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
                      {formatMoney(client.totalBilled, "NGN")}
                    </p>
                  </div>
                  <div className="border-l border-border pl-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Invoices
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {client.invoiceCount}
                    </p>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {!error && (
          <NavigationButton
            meta={meta}
            page={page}
            showViewAll={false}
            isFetching={isFetching}
            path="clients"
          />
        )}
      </div>
    </div>
  );
}

export default Page;
