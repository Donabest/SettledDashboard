"use client";

import { useCallback, useState } from "react";
import type { SubmitEvent } from "react";
import { Globe2, Mail, MapPin, Phone, UserRound, X } from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";

export type ClientFormValues = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
};

type ClientModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: ClientFormValues) => Promise<void>;
  initialValues?: ClientFormValues;
  isSubmitting?: boolean;
  error?: string;
};

const fields = [
  {
    name: "name",
    label: "Name",
    placeholder: "Enter clients name...",
    icon: UserRound,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "Enter clients email...",
    icon: Mail,
  },
  {
    name: "phone",
    label: "Phone",
    type: "tel",
    placeholder: "Enter clients phone No...",
    icon: Phone,
  },
  {
    name: "address",
    label: "Address",
    placeholder: "Enter clients address...",
    icon: MapPin,
  },
  {
    name: "city",
    label: "City",
    placeholder: "Enter clients city...",
    icon: MapPin,
  },
  {
    name: "country",
    label: "Country",
    placeholder: "Enter clients country...",
    icon: Globe2,
  },
] as const;

export default function ClientModal({
  open,
  onClose,
  onSubmit,
  initialValues,
  isSubmitting = false,
  error,
}: ClientModalProps) {
  const [values, setValues] = useState(() => initialValues ?? {
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    country: "",
  });
  const isFormComplete = Object.values(values).every(
    (value) => value.trim().length > 0,
  );

  const closeFromOutside = useCallback(() => {
    if (!isSubmitting) onClose();
  }, [isSubmitting, onClose]);

  const modalRef = useClickOutside(closeFromOutside, open);

  if (!open) return null;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(values);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-[2px]"
      role="presentation"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-modal-title"
        className="my-auto w-full max-w-2xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-secondary text-muted">
              <UserRound size={18} />
            </span>
            <div>
              <p className="font-unbounded text-[9px] font-bold uppercase tracking-wider text-muted">
                Relationships / Clients
              </p>
              <h2
                id="client-modal-title"
                className="mt-1.5 text-lg font-semibold text-white"
              >
                {initialValues ? "Edit client" : "Add a client"}
              </h2>
              <p className="mt-1 text-sm text-muted">
                Save their contact and billing details.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="p-1.5 text-muted transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => {
              const { name, label, placeholder, icon: Icon } = field;
              return (
                <label key={name}>
                  <span className="label">{label}</span>
                  <span className="relative block">
                    <Icon
                      size={15}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      required
                      type={"type" in field ? field.type : "text"}
                      value={values[name]}
                      placeholder={placeholder}
                      onChange={(event) =>
                        setValues((current) => ({
                          ...current,
                          [name]: event.target.value,
                        }))
                      }
                      className="input rounded-none border-border pl-10 outline-none"
                      autoComplete={
                        name === "name"
                          ? "name"
                          : name === "email"
                            ? "email"
                            : "off"
                      }
                    />
                  </span>
                </label>
              );
            })}
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-400">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="border border-border px-6 py-1.5 text-sm text-muted cursor-pointer transition-colors hover:bg-white/5 hover:text-white "
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormComplete || isSubmitting}
              className="bg-primary px-6 py-1.5 text-sm font-semibold text-secondary  cursor-pointer transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60 "
            >
              {isSubmitting
                ? "Saving…"
                : initialValues
                  ? "Save changes"
                  : "Save client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
