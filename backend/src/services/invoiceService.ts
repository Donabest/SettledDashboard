import { prisma } from "../lib/client.ts";
import AppError from "../utils/appError.ts";
import slugify from "slugify";
import { nanoid } from "nanoid";
import {
  invoiceSchema,
  invoiceSchemaUpdate,
} from "../schemas/invoicezodSchema.ts";
import type { Request } from "express";
import type { paramId } from "../lib/type.ts";
import {
  calculateInvoiceTotal,
  calculatePaymentSplitPer,
} from "./calculation.ts";
import { addDays } from "date-fns";

export const invoiceService = async (req: Request) => {
  const result = invoiceSchema.safeParse(req.body);

  if (!result.success) throw new AppError(result.error.issues[0].message, 404);

  const slug = slugify(`${result.data.title}-${nanoid(10)}`, { lower: true });

  const invoice = await prisma.$transaction(async (tx) => {
    const {
      items,
      discount,
      number: num,
      clientId,
      notes,
      splitPayment,
      paymentSchedule,
      ...invoiceData
    } = result.data;

    const client = await tx.client.findUnique({
      where: { id: clientId, userId: req.user.id },
    });

    if (!client) throw new AppError("Client not found", 404);

    const userSetting = await tx.userSettings.findUnique({
      where: { userId: req.user.id },
    });

    if (!userSetting) throw new AppError("user setting not found", 404);

    const note = notes || userSetting.defaultNotes;
    const taxRate = result.data.taxRate ?? userSetting.defaultTaxRate;
    const number = String(num ?? userSetting.invoiceNumber);

    const { calculatedItems, subtotal, taxTotal, total } =
      calculateInvoiceTotal(items, taxRate, discount);

    await tx.userSettings.update({
      where: { userId: req.user.id },
      data: {
        invoiceNumber: { increment: 1 },
      },
    });

    const createInvoice = await tx.invoice.create({
      data: {
        ...invoiceData,
        number,
        clientId: client.id,
        userId: req.user.id,
        slug,
        subtotal,
        taxRate,
        taxTotal,
        discount,
        total,
        paidAt: null,
        notes: note,
        splitPayment,
        items: { create: calculatedItems },
        issueDate: new Date(),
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
        clientSnapshot: {
          name: client.name,
          email: client.email,
          phone: client.phone,
          address: client.address,
          city: client.city,
          country: client.country,
        },
      },
      include: {
        items: true,
      },
    });

    if (splitPayment) {
      if (paymentSchedule?.length) {
        const { totalPercentage, schedulePay } = calculatePaymentSplitPer(
          paymentSchedule,
          total,
        );

        if (totalPercentage !== 100)
          throw new AppError(
            "Payment schedule percentages must equal 100%",
            400,
          );

        await tx.paymentSchedule.createMany({
          data: schedulePay.map((schedule, i) => ({
            ...schedule,
            invoiceId: createInvoice.id,
            status: i === 0 ? "PENDING" : "ON_HOLD",
            order: i + 1,
          })),
        });
      } else {
        await tx.paymentSchedule.createMany({
          data: [
            {
              invoiceId: createInvoice.id,
              percentage: 50,
              order: 1,
              amount: total.mul(0.5),
              description: "Upfront Deposit",
              status: "PENDING",
              dueDate: createInvoice.createdAt,
            },
            {
              invoiceId: createInvoice.id,
              order: 2,
              percentage: 50,
              amount: total.mul(0.5),
              description: "Final Balance",
              status: "ON_HOLD",
              dueDate: addDays(createInvoice.createdAt, 30),
            },
          ],
        });
      }
    }

    const invoiceWithRelations = await tx.invoice.findUnique({
      where: {
        id: createInvoice.id,
      },
      include: {
        items: true,
        paymentSchedule: true,
      },
    });

    return invoiceWithRelations;
  });

  return invoice;
};

export const updateInvoice = async (req: Request<paramId>) => {
  const { id } = req.params;
  const result = invoiceSchemaUpdate.safeParse(req.body);

  if (!result.success) throw new AppError(result.error.issues[0].message, 404);

  const invoiceUpdate = await prisma.$transaction(async (tx) => {
    const existingInvoice = await tx.invoice.findUnique({
      where: { id, userId: req.user.id },
      include: { items: true },
    });

    if (!existingInvoice)
      throw new AppError(`There is no invoice with id:(${id})`, 404);

    if (existingInvoice.status === "PAID")
      throw new AppError(
        "This invoice is already been paid,can't perform this action",
        404,
      );

    const data: any = {
      title: result.data.title ?? existingInvoice.title,
      status: result.data.status ?? existingInvoice.status,
      dueDate: result.data.dueDate ?? existingInvoice.dueDate,
      clientId: result.data.clientId ?? existingInvoice.clientId,
      notes: result.data.notes ?? existingInvoice.notes,
    };

    if (
      result.data.items !== undefined ||
      result.data.discount !== undefined ||
      result.data.taxRate !== undefined
    ) {
      const items =
        result.data.items ??
        existingInvoice.items.map((item) => ({
          description: item.description,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        }));

      const taxRate = result.data.taxRate ?? +existingInvoice.taxRate;
      const discount = result.data.discount ?? +existingInvoice.discount;
      const { calculatedItems, taxTotal, total, subtotal } =
        calculateInvoiceTotal(items, taxRate, discount);

      data.taxTotal = taxTotal;
      data.total = total;
      data.subtotal = subtotal;
      data.discount = discount;
      data.taxRate = taxRate;

      if (result.data.items !== undefined) {
        await tx.invoiceLineItems.deleteMany({ where: { invoiceId: id } });
        await tx.invoiceLineItems.createMany({
          data: [
            ...calculatedItems.map((item) => ({ invoiceId: id, ...item })),
          ],
        });
      }
    }

    return await tx.invoice.update({
      where: { id, userId: req.user.id },
      data,
      include: {
        items: true,
      },
    });
  });

  return invoiceUpdate;
};
