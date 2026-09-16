import { prisma } from "../lib/client.ts";
import AppError from "../utils/appError.ts";
import slugify from "slugify";
import { nanoid } from "nanoid";
import { invoiceSchema } from "../schemas/invoicezodSchema.ts";
import type { Request } from "express";

export const invoiceService = async (req: Request) => {
  const result = invoiceSchema.safeParse(req.body);

  if (!result.success) throw new AppError(result.error.issues[0].message, 404);

  const calculatedPrice = result.data.items.map((item) => ({
    ...item,
    amount: item.quantity * item.unitPrice,
  }));

  const subtotal = calculatedPrice.reduce((sum, item) => sum + item.amount, 0);
  const slug = slugify(`${result.data.title}-${nanoid(10)}`, { lower: true });

  const invoice = await prisma.$transaction(async (tx) => {
    const client = await tx.client.findUnique({
      where: { id: result.data.clientId, userId: req.user.id },
    });

    if (!client) throw new AppError("Client not found", 404);

    const userSetting = await tx.userSettings.findUnique({
      where: { userId: req.user.id },
    });

    if (!userSetting) throw new AppError("user setting not found", 404);

    const taxRate = result.data.taxRate ?? userSetting.defaultTaxRate;
    const taxTotal = subtotal * (taxRate / 100);
    const total = subtotal + taxTotal - result.data.discount;
    const number = String(result.data.number ?? userSetting.invoiceNumber);

    await tx.userSettings.update({
      where: { userId: req.user.id },
      data: {
        invoiceNumber: { increment: 1 },
      },
    });

    const createInvoice = await tx.invoice.create({
      data: {
        ...result.data,
        number,
        clientId: client.id,
        userId: req.user.id,
        slug,
        clientSnapshot: {
          name: client.name,
          email: client.email,
          phone: client.phone,
          address: client.address,
          city: client.city,
          country: client.country,
        },
        subtotal,
        taxRate,
        taxTotal,
        discount: result.data.discount,
        total,
        businessSnapshot: {
          businessName: userSetting.businessName,
          businessEmail: userSetting.businessEmail,
          businessPhone: userSetting.businessPhone,
          businessAddress: userSetting.businessAddress,
          currency: userSetting.currency,
          invoicePrefix: userSetting.invoicePrefix,
          invoiceNumber: userSetting.invoiceNumber,
          defaultTaxRate: userSetting.defaultTaxRate,
        },
        items: { create: calculatedPrice },
        issueDate: new Date(),
      },
    });

    return createInvoice;
  });

  return invoice;
};
