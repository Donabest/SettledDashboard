"use client";

import { Check, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import type { SubmitEvent } from "react";
import type { prop } from "../utils/type";
import {
  useSaveUserSettings,
  useUserSettings,
} from "../Settings/useUserSettings";
import SettingsHeader from "./settingsHeader";

function InvoiceTermsAndConditionSetting({ activeTab }: prop) {
  const { settings, isLoading } = useUserSettings();
  const { saveSettings, isSaving } = useSaveUserSettings();
  const [draft, setDraft] = useState<string[] | null>(null);
  const [newTerm, setNewTerm] = useState("");
  const [message, setMessage] = useState("");
  const terms = draft ?? settings?.defaultTerms ?? [];

  if (activeTab !== "Terms") return null;

  function updateTerm(index: number, value: string) {
    setDraft((current) =>
      (current ?? settings?.defaultTerms ?? []).map((term, termIndex) =>
        termIndex === index ? value : term,
      ),
    );
    setMessage("");
  }

  function removeTerm(index: number) {
    setDraft((current) =>
      (current ?? settings?.defaultTerms ?? []).filter(
        (_, termIndex) => termIndex !== index,
      ),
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
        (existing) => existing.trim().toLowerCase() === term.toLowerCase(),
      )
    ) {
      setMessage("That term is already in the list.");
      return;
    }
    setDraft([...terms, term]);
    setNewTerm("");
    setMessage("");
  }

  async function saveTerms() {
    const cleanedTerms = terms.map((term) => term.trim()).filter(Boolean);
    try {
      await saveSettings({ defaultTerms: cleanedTerms });
      setDraft(null);
      setMessage("Default terms saved.");
    } catch {
      setMessage("Terms could not be saved.");
    }
  }

  return (
    <div>
      <SettingsHeader
        title="Terms & Conditions"
        desc="These default terms can be added to every new invoice."
      />
      <div className="mt-6 max-w-3xl">
        <div className="mb-3">
          <h3 className="text-sm font-medium text-white">Default terms</h3>
          <p className="mt-1 text-xs text-muted">
            {terms.length} {terms.length === 1 ? "term" : "terms"} will be
            available on new invoices.
          </p>
        </div>
        {isLoading && !settings ? (
          <div className="h-32 animate-pulse bg-white/3" />
        ) : (
          <div className="space-y-2">
            {terms.length ? (
              terms.map((term, index) => (
                <div
                  key={`${index}-${term}`}
                  className="flex items-start gap-3 border border-border bg-secondary p-3"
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
                    className="mt-0.5 p-2 text-muted transition-colors hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            ) : (
              <div className="border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
                No default terms yet. Add one below to get started.
              </div>
            )}
          </div>
        )}
        <form onSubmit={addTerm} className="mt-3 flex gap-2">
          <input
            value={newTerm}
            onChange={(event) => {
              setNewTerm(event.target.value);
              setMessage("");
            }}
            placeholder="Add a term, e.g. Payment is due within 14 days."
            className="input min-w-0 flex-1 rounded-none"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-2 bg-primary px-3 py-2 text-xs font-semibold text-secondary hover:bg-primary/85"
          >
            <Plus size={16} />
            Add term
          </button>
        </form>
        <div className="mt-3 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p
            aria-live="polite"
            className="min-w-0 wrap-break-word text-xs text-muted"
          >
            {message}
          </p>
          <button
            type="button"
            onClick={() => void saveTerms()}
            disabled={isSaving || isLoading || !settings}
            className="inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {message === "Default terms saved." ? (
              <Check size={15} />
            ) : (
              <Save size={15} />
            )}
            {isSaving ? "Saving…" : "Save default terms"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default InvoiceTermsAndConditionSetting;
