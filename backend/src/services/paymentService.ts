import { prisma } from "../lib/client.ts";
import AppError from "../utils/appError.ts";
import { nanoid } from "nanoid";

const PAYSTACK_URL = "https://api.paystack.co";

export const initializeTransaction = async (invoiceId: string) => {
  const invoice = await prisma.invoice.findUnique({
    where: {
      id: invoiceId,
    },
    select: {
      id: true,
      total: true,
      status: true,
      client: {
        select: {
          email: true,
        },
      },
      user: {
        select: {
          userSettings: {
            select: {
              currency: true,
            },
          },
        },
      },
    },
  });

  if (!invoice) {
    throw new AppError("Invoice not found", 404);
  }

  if (invoice.status === "paid") {
    throw new AppError("Invoice has already been paid", 400);
  }

  const amount = Math.round(invoice.total * 100);
  const reference = `SETTLED-${invoice.id}-${nanoid(15)}`;

  const res = await fetch(`${PAYSTACK_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: invoice.client.email,
      amount,
      currency: invoice.user.userSettings?.currency,
      reference,
    }),
  });

  const data = await res.json();

  if (!data.status) throw new AppError(data.message, 400);

  await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      reference: data.data.reference,
      amount: invoice.total,
      status: "PENDING",
    },
  });

  return data;
};
