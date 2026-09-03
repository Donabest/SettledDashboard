"use client";

import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useMemo,
  useState,
} from "react";

type recipient = {
  name: string;
  email: string;
  location: string;
};
type contextType = {
  invoiceNumber: string;
  issueDate: string;
  recipient: recipient;
  dueDate: string;
  reference: string;
  items: LineItem[];
  total: number;
  subtotal: number;
  discount: number;
  discountAmount: number;
  tax: number;
  taxAmount: number;
  terms: string[];
  notes: string;
  isSent: boolean;
  balanceAmount: number;
  setInvoiceNumber: Dispatch<SetStateAction<string>>;
  setReference: Dispatch<SetStateAction<string>>;
  setRecipient: Dispatch<
    SetStateAction<{
      name: string;
      email: string;
      location: string;
    }>
  >;
  setIssueDate: Dispatch<SetStateAction<string>>;
  setDueDate: Dispatch<SetStateAction<string>>;
  setItems: Dispatch<SetStateAction<LineItem[]>>;
  setDiscount: Dispatch<SetStateAction<number>>;
  setTax: Dispatch<SetStateAction<number>>;
  setDepositPercent: Dispatch<SetStateAction<number>>;
  setTerms: Dispatch<SetStateAction<string[]>>;
  setNotes: Dispatch<SetStateAction<string>>;
  setIsSent: Dispatch<SetStateAction<boolean>>;
};
type LineItem = {
  id: number;
  description: string;
  quantity: number;
  rate: number;
};

const createInvoice = createContext<null | contextType>(null);

function CreateInvoiceProvider({ children }: { children: ReactNode }) {
  const [invoiceNumber, setInvoiceNumber] = useState("INV-1048");
  const [reference, setReference] = useState("");
  const [recipient, setRecipient] = useState({
    name: "Ava Okafor",
    email: "ava@okaforstudio.com",
    location: "Lagos, Nigeria",
  });
  const [issueDate, setIssueDate] = useState("2026-08-27");
  const [dueDate, setDueDate] = useState("2026-09-10");
  const [items, setItems] = useState<LineItem[]>([
    {
      id: 1,
      description: "Brand strategy & visual identity",
      quantity: 1,
      rate: 2400,
    },
    {
      id: 2,
      description: "Website design — homepage and key pages",
      quantity: 1,
      rate: 1800,
    },
  ]);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [depositPercent, setDepositPercent] = useState(50);

  const [terms, setTerms] = useState([
    "Payment is due by the date shown on this invoice.",
    "All custom apparel design orders are final.",
    "Revisions apply strictly to technical or design errors, not entirely new concepts.",
    "Delivery/courier fees are excluded and are to be settled with the rider upon arrival.",
  ]);

  const [notes, setNotes] = useState("Thank you for your choosing us.");
  const [isSent, setIsSent] = useState(false);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.quantity * item.rate, 0),
    [items],
  );
  const discountAmount = subtotal * (discount / 100);
  const taxAmount = (subtotal - discountAmount) * (tax / 100);
  const total = subtotal - discountAmount + taxAmount;
  const depositAmount = total * (depositPercent / 100);
  const balanceAmount = total - depositAmount;

  return (
    <createInvoice.Provider
      value={{
        invoiceNumber,
        issueDate,
        recipient,
        dueDate,
        reference,
        items,
        total,
        subtotal,
        discount,
        discountAmount,
        tax,
        taxAmount,
        terms,
        notes,
        isSent,
        balanceAmount,
        setInvoiceNumber,
        setReference,
        setRecipient,
        setIssueDate,
        setDueDate,
        setItems,
        setDiscount,
        setTax,
        setDepositPercent,
        setTerms,
        setNotes,
        setIsSent,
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
