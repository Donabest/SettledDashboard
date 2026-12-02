import { clientType } from "./clientType";
import { invoiceType } from "./invoiceType";

export type AuthResponse = {
  token: string;
  status: "Success";
  message?: string;
  user: AuthUser;
};

type AuthUser = {
  id: string;
  name: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  photo?: string | null;
  updatedAt?: string;
  message?: string;
};

export type logOutResponse = {
  status: "success";
};

export type invoicesResponse = {
  status: "Success";
  length: number;
  data: { invoices: invoiceType[] };
  meta: { limit: number; page: number; total: number; totalPages: number };
};

export type clientResponse = {
  status: "Success";
  length: number;
  clients: clientType[];
  meta: {
    limit: number;
    page: number;
    total: number;
    totalPages: number;
    totalClientsInvoices: number;
  };
};
