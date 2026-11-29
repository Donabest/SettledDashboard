"use client";

import { Check, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { useCreateInvoice } from "../context/useCreateInvoice";
import { prop } from "../utils/type";
import SettingsHeader from "./settingsHeader";

function InvoiceTermsAndConditionSetting({ activeTab }: prop) {
  const { terms, setTerms } = useCreateInvoice();
  const [newTerm, setNewTerm] = useState("");
  const [message, setMessage] = useState("");

  if (activeTab !== "Terms") return null;

  function updateTerm(index: number, value: string) {
    setTerms((currentTerms) =>
      currentTerms.map((term, termIndex) =>
        termIndex === index ? value : term,
      ),
    );
    setMessage("");
  }

  function removeTerm(index: number) {
    setTerms((currentTerms) =>
      currentTerms.filter((_, termIndex) => termIndex !== index),
    );
    setMessage("");
  }

  function addTerm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = newTerm.trim();

    if (!term) {
      setMessage("Write a term before adding it.");
      return;
    }

    if (
      terms.some(
        (existingTerm) =>
          existingTerm.trim().toLowerCase() === term.toLowerCase(),
      )
    ) {
      setMessage("That term is already in the list.");
      return;
    }

    setTerms((currentTerms) => [...currentTerms, term]);
    setNewTerm("");
    setMessage("");
  }

  function saveTerms() {
    const cleanedTerms = terms.map((term) => term.trim()).filter(Boolean);
    setTerms(cleanedTerms);
    setMessage("Default terms saved.");
  }

  return (
    <div>
      <SettingsHeader
        title="Terms & Conditions"
        desc="These default terms are added to every new invoice. Keep them short and clear for your clients."
      />

      <div className="mt-6 max-w-3xl">
        <div className="mb-3">
          <h3 className="text-sm font-medium text-white">Default terms</h3>
          <p className="mt-1 text-xs text-muted">
            {terms.length} {terms.length === 1 ? "term" : "terms"} will be
            included on new invoices.
          </p>
        </div>

        <div className="space-y-2">
          {terms.length ? (
            terms.map((term, index) => (
              <div
                key={`${term}-${index}`}
                className="group flex items-start gap-3 rounded-sm border border-border bg-secondary p-3"
              >
                <span className="mt-2 text-xs font-medium text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <textarea
                  aria-label={`Term ${index + 1}`}
                  value={term}
                  rows={2}
                  onChange={(event) => updateTerm(index, event.target.value)}
                  className="min-h-10 flex-1 resize-y bg-transparent py-1 text-sm leading-5 text-white outline-none placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={() => removeTerm(index)}
                  aria-label={`Remove term ${index + 1}`}
                  className="mt-0.5 rounded-sm p-2 text-muted transition-colors hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          ) : (
            <div className="rounded-sm border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
              No default terms yet. Add one below to get started.
            </div>
          )}
        </div>

        <form onSubmit={addTerm} className="mt-3 flex gap-2">
          <input
            value={newTerm}
            onChange={(event) => {
              setNewTerm(event.target.value);
              setMessage("");
            }}
            placeholder="Add a new term, e.g. Payment is due within 14 days."
            className="input min-w-0 flex-1"
          />
          <button
            type="submit"
            className="flex shrink-0 items-center gap-2 rounded-sm bg-primary px-3 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Plus size={16} />
            Add term
          </button>
        </form>

        <div className="mt-3 flex items-center justify-between gap-4">
          <p aria-live="polite" className="text-xs text-muted">
            {message}
          </p>
          <button
            type="button"
            onClick={saveTerms}
            className="flex items-center gap-2 rounded-sm border border-border px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer"
          >
            {message === "Default terms saved." ? (
              <Check size={15} />
            ) : (
              <Save size={15} />
            )}
            Save default terms
          </button>
        </div>
      </div>
    </div>
  );
}

export default InvoiceTermsAndConditionSetting;
