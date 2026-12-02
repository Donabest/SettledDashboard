"use client";

import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { getAuthSession, subscribeToAuth } from "../services/authSessions";
import { getUserSettings } from "../services/settingsApi";

type contextType = {
  terms: string[];
  setTerms: Dispatch<SetStateAction<string[]>>;
};

const createInvoice = createContext<null | contextType>(null);
function CreateInvoiceProvider({ children }: { children: ReactNode }) {
  const token = useSyncExternalStore(
    subscribeToAuth,
    () => getAuthSession() ?? null,
    () => null,
  );
  const { data: settings } = useQuery({
    queryKey: ["userSettings"],
    queryFn: getUserSettings,
    enabled: Boolean(token),
  });
  const [termsOverride, setTermsOverride] = useState<string[] | null>(null);
  const terms = termsOverride ?? settings?.defaultTerms ?? [];

  function setTerms(action: SetStateAction<string[]>) {
    setTermsOverride((current) => {
      const existing = current ?? settings?.defaultTerms ?? [];
      return typeof action === "function" ? action(existing) : action;
    });
  }

  return (
    <createInvoice.Provider
      value={{
        setTerms,
        terms,
      }}
    >
      {children}
    </createInvoice.Provider>
  );
}

function useCreateInvoice() {
  const context = useContext(createInvoice);
  if (!context)
    throw new Error("createInvoice was used outside of createInvoiceProvider");

  return context;
}

export { CreateInvoiceProvider, useCreateInvoice };
