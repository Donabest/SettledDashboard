"use client";

import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useState,
} from "react";

type contextType = {
  terms: string[];
  setTerms: Dispatch<SetStateAction<string[]>>;
  invoiceTerms: string[];
  setInvoiceTerms: Dispatch<SetStateAction<string[]>>;
};

const createInvoice = createContext<null | contextType>(null);
function CreateInvoiceProvider({ children }: { children: ReactNode }) {
  const [terms, setTerms] = useState([
    "Payment is due by the date shown on this invoice.",
    "All custom apparel design orders are final.",
    "Revisions apply strictly to technical or design errors, not entirely new concepts.",
    "Delivery/courier fees are excluded and are to be settled with the rider upon arrival.",
  ]);

  const [invoiceTerms, setInvoiceTerms] = useState([...terms]);

  return (
    <createInvoice.Provider
      value={{
        setTerms,
        setInvoiceTerms,
        terms,
        invoiceTerms,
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
