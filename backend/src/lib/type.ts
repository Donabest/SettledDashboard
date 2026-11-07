import type { Prisma } from "../../generated/prisma/client.ts";
import type { status } from "../../generated/prisma/enums.ts";

export interface paramId {
  id: string;
}

export interface paramSlug {
  slug: string;
}
export interface paramInvoice {
  invoiceId: string;
}

export interface customHttpError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;
}

export type invoiceEmailType = {
  id: string;
  clientName: string;
  invoiceNumber: string;
  invoicePrefix: string;
  status: status;
  invoiceTitle: string;
  total: Prisma.Decimal;
  dueDate: string;
  businessName: string;
  note: string | null;
  slug: string;
};

export type resetPassswordType = {
  name: string;
  resetURL: string;
  expiresIn: string;
};

export type paymentEmailType = {
  name: string;
  invoiceNumber: string;
  invoicePrefix: string;
  clientName: string;
  currency: string;
  total: Prisma.Decimal;
  paidAt: string | undefined;
  invoiceUrl: string;
};

export type invoiceReminderType = {
  clientName: string;
  businessName: string;
  invoiceNumber: string;
  invoicePrefix: string;
  total: Prisma.Decimal;
  currency: string;
  dueDate: string;
  paymentUrl: string;
};

export type BusinessSnapshot = {
  businessName: string;
  invoicePrefix: string;
  invoiceNumber: string;
  currency: string;
};

export type clientSnapshot = {
  name: string;
  email: string;
};
