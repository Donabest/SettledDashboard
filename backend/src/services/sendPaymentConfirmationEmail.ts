import Email from "../utils/email.ts";
import { getFrontendUrl } from "../utils/frontendUrl.ts";
import type { Prisma } from "../../generated/prisma/client.ts";
import type { JsonValue } from "@prisma/client/runtime/client";

type businessType = {
  businessName: string;
  businessEmail: string;
  currency: string;
  invoicePrefix: string;
  invoiceNumber: string;
};

type clientType = {
  name: string;
};

type invoiceWithUser = {
  user: {
    name: string;
    email: string;
  };
  id: string;
  slug: string;
  total: Prisma.Decimal;
  clientSnapshot: JsonValue;
  businessSnapshot: JsonValue;
  paidAt: Date | null;
};

export const sendPaymentConfirmationEmail = async (
  invoice: invoiceWithUser,
) => {
  const business = invoice.businessSnapshot as businessType;
  const client = invoice.clientSnapshot as clientType;

  const payEmailInfo = {
    name: business.businessName ?? invoice.user.name,
    invoiceNumber: business.invoiceNumber,
    invoicePrefix: business.invoicePrefix,
    clientName: client.name,
    currency: business.currency,
    total: invoice.total,
    paidAt: invoice.paidAt?.toLocaleString(),
    invoiceUrl: getFrontendUrl(
      `/Invoices/public/${encodeURIComponent(invoice.slug)}`,
    ),
  };

  await new Email({
    name: business.businessName ?? invoice.user.name,
    email: business.businessEmail ?? invoice.user.email,
    subject: "Payment Settled",
  }).sendPaymentEmail(payEmailInfo);
};
