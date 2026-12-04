import { prisma } from "../lib/client.ts";
import AppError from "../utils/appError.ts";
import slugify from "slugify";
import { nanoid } from "nanoid";
import {
  invoiceSchema,
  invoiceSchemaUpdate,
} from "../schemas/invoicezodSchema.ts";
import type { Request } from "express";
import type { BusinessSnapshot, paramId } from "../lib/type.ts";
import {
  calculateInvoiceTotal,
  calculatePaymentSplitPer,
} from "./calculation.ts";
import { addDays } from "date-fns";
import { activityLog } from "./activityLog.ts";
import { createNotication } from "./notification.ts";

export const invoiceService = async (req: Request) => {
  const result = invoiceSchema.safeParse(req.body);
  if (!result.success) throw new AppError(result.error.issues[0].message, 400);

  const {
    items,
    discount,
    clientId,
    notes,
    splitPayment,
    paymentSchedule,
    ...invoiceData
  } = result.data;
  const userId = req.user.id;

  // reads run outside the transaction, in parallel
  const [client, userSetting] = await Promise.all([
    prisma.client.findUnique({ where: { id: clientId, userId } }),
    prisma.userSettings.findUnique({ where: { userId } }),
  ]);
  if (!client) throw new AppError("Client not found", 404);
  if (!userSetting) throw new AppError("user setting not found", 404);

  const note = notes || userSetting.defaultNotes;
  const taxRate = result.data.taxRate ?? userSetting.defaultTaxRate;
  const { calculatedItems, subtotal, taxTotal, total } = calculateInvoiceTotal(
    items,
    taxRate,
    discount,
  );

  // build the schedule (and validate it) before touching the transaction
  let scheduleData:
    | {
        percentage: number;
        order: number;
        amount: typeof total;
        description: string;
        status: "PENDING" | "ON_HOLD";
        dueDate: Date | string;
      }[]
    | undefined;

  if (splitPayment) {
    if (paymentSchedule?.length) {
      const { totalPercentage, schedulePay } = calculatePaymentSplitPer(
        paymentSchedule,
        total,
      );
      if (totalPercentage !== 100)
        throw new AppError("Payment schedule percentages must equal 100%", 400);

      scheduleData = schedulePay.map((s, i) => ({
        ...s,
        status: i === 0 ? ("PENDING" as const) : ("ON_HOLD" as const),
        order: i + 1,
      }));
    } else {
      const now = new Date();
      scheduleData = [
        {
          order: 1,
          percentage: 50,
          amount: total.mul(0.5),
          description: "Upfront Deposit",
          status: "PENDING",
          dueDate: now,
        },
        {
          order: 2,
          percentage: 50,
          amount: total.mul(0.5),
          description: "Final Balance",
          status: "ON_HOLD",
          dueDate: addDays(now, userSetting.defaultPaymentTermDays),
        },
      ];
    }
  }

  // transaction: only the writes that must succeed together
  const invoice = await prisma.$transaction(
    async (tx) => {
      const counter = await tx.userSettings.update({
        where: { userId },
        data: { invoiceNumber: { increment: 1 } },
        select: { invoiceNumber: true },
      });
      const assignedInvoiceNumber = counter.invoiceNumber - 1;

      return tx.invoice.create({
        data: {
          ...invoiceData,
          number: String(assignedInvoiceNumber),
          clientId: client.id,
          userId,
          slug: slugify(`${result.data.title}-${nanoid(10)}`, { lower: true }),
          subtotal,
          taxRate,
          taxTotal,
          discount,
          total,
          paidAt: null,
          notes: note,
          terms: result.data.terms ?? userSetting.defaultTerms,
          splitPayment,
          issueDate: new Date(),
          items: { createMany: { data: calculatedItems } },
          ...(scheduleData && {
            paymentSchedule: { createMany: { data: scheduleData } },
          }),
          businessSnapshot: {
            businessName: userSetting.businessName,
            businessEmail: userSetting.businessEmail,
            businessPhone: userSetting.businessPhone,
            businessAddress: userSetting.businessAddress,
            currency: userSetting.currency,
            invoicePrefix: userSetting.invoicePrefix,
            invoiceNumber: assignedInvoiceNumber,
            defaultTaxRate: userSetting.defaultTaxRate,
            bankName: userSetting.bankName,
            accountName: userSetting.accountName,
            accountNumber: userSetting.accountNumber,
            BTCAddress: userSetting.BTCAddress,
            paymentInstructions: userSetting.paymentInstructions,
          },
          clientSnapshot: {
            name: client.name,
            email: client.email,
            phone: client.phone,
            address: client.address,
            city: client.city,
            country: client.country,
          },
          invRef: userSetting.invoicePrefix + assignedInvoiceNumber,
        },
        include: { items: true, paymentSchedule: true },
      });
    },
    { maxWait: 10000, timeout: 15000 }, // safety net
  );

  // after commit: side effects, can't break or outlive the invoice
  const b = invoice.businessSnapshot as BusinessSnapshot;
  void Promise.all([
    activityLog(
      {
        userId,
        type: "INVOICE_CREATED",
        description: `Created invoice ${b.invoicePrefix}${b.invoiceNumber}`,
        metadata: {
          invoiceId: invoice.id,
          invoiceSlug: invoice.slug,
          invoiceNumber: invoice.number,
          invoicePrefix: b.invoicePrefix,
        },
      },
      prisma,
    ),
    createNotication(
      {
        userId,
        title: "Invoice created",
        type: "INVOICE_CREATED",
        message: `Created invoice ${b.invoicePrefix}${b.invoiceNumber}`,
        actionUrl: `/Invoices/public/${invoice.slug}`,
        referenceId: invoice.id,
      },
      prisma,
    ),
  ]).catch(console.error);

  return invoice;
};

export const updateInvoice = async (req: Request<paramId>) => {
  const { id } = req.params;
  const result = invoiceSchemaUpdate.safeParse(req.body);

  if (!result.success) throw new AppError(result.error.issues[0].message, 404);

  const invoiceUpdate = await prisma.$transaction(async (tx) => {
    const existingInvoice = await tx.invoice.findUnique({
      where: { id, userId: req.user.id },
      include: { items: true, paymentSchedule: true },
    });

    // checking invoice existence
    if (!existingInvoice)
      throw new AppError(`There is no invoice with id:(${id})`, 404);

    // guard for checking paid invoice
    if (
      existingInvoice.status === "PAID" ||
      existingInvoice.status === "PARTIALLY_PAID"
    )
      throw new AppError(
        "Paid or partially paid invoices can't be edited",
        409,
      );

    //check for the client Identity provided
    if (result.data.clientId !== undefined) {
      const client = await tx.client.findUnique({
        where: {
          id: result.data.clientId,
          userId: req.user.id,
        },
      });

      if (!client) {
        throw new AppError("Client not found", 404);
      }
    }

    // save old or new items update
    const financialFieldsChanged =
      result.data.items !== undefined ||
      result.data.discount !== undefined ||
      result.data.taxRate !== undefined;

    const hasPaidSchedule = existingInvoice.paymentSchedule.some(
      (schedule) => schedule.status === "PAID",
    );

    if (hasPaidSchedule && financialFieldsChanged) {
      throw new AppError(
        "Invoice financial details cannot be changed after a payment has been made",
        400,
      );
    }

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

    const newTotal = financialFieldsChanged ? total : existingInvoice.total;

    if (
      financialFieldsChanged &&
      existingInvoice.splitPayment &&
      result.data.paymentSchedule === undefined
    ) {
      await Promise.all(
        existingInvoice.paymentSchedule.map((schedule) =>
          tx.paymentSchedule.update({
            where: { id: schedule.id },
            data: {
              amount: newTotal.mul(schedule.percentage).div(100),
            },
          }),
        ),
      );
    }
    const data: any = {
      title: result.data.title ?? existingInvoice.title,
      dueDate: result.data.dueDate ?? existingInvoice.dueDate,
      clientId: result.data.clientId ?? existingInvoice.clientId,
      notes: result.data.notes ?? existingInvoice.notes,
      terms: result.data.terms ?? existingInvoice.terms,
      invRef: result.data.invRef ?? existingInvoice.invRef,
    };

    // recalculate items update
    if (financialFieldsChanged) {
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

    // split to split update
    if (existingInvoice.splitPayment && result.data.splitPayment) {
      if (result.data.paymentSchedule !== undefined) {
        if (hasPaidSchedule)
          throw new AppError(
            "This part of schedule invoice is already been paid,can't perform this action",
            404,
          );
        const { totalPercentage, schedulePay } = calculatePaymentSplitPer(
          result.data.paymentSchedule,
          newTotal,
        );

        if (totalPercentage !== 100)
          throw new AppError(
            "Payment schedule percentages must equal 100%",
            400,
          );

        await tx.paymentSchedule.deleteMany({ where: { invoiceId: id } });

        await tx.paymentSchedule.createMany({
          data: schedulePay.map((schedule, i) => ({
            ...schedule,
            invoiceId: id,
            status: i === 0 ? "PENDING" : "ON_HOLD",
            order: i + 1,
          })),
        });
      }
    }

    // normal to split update
    if (!existingInvoice.splitPayment && result.data.splitPayment) {
      if (hasPaidSchedule) {
        throw new AppError(
          "This part of the schedule invoice has already been paid",
          400,
        );
      }
      if (result.data.paymentSchedule !== undefined) {
        const { totalPercentage, schedulePay } = calculatePaymentSplitPer(
          result.data.paymentSchedule,
          newTotal,
        );

        if (totalPercentage !== 100)
          throw new AppError(
            "Payment schedule percentages must equal 100%",
            400,
          );

        await tx.paymentSchedule.createMany({
          data: schedulePay.map((schedule, i) => ({
            ...schedule,
            invoiceId: id,
            status: i === 0 ? "PENDING" : "ON_HOLD",
            order: i + 1,
          })),
        });
      } else if (result.data.paymentSchedule === undefined) {
        await tx.paymentSchedule.createMany({
          data: [
            {
              invoiceId: existingInvoice.id,
              percentage: 50,
              order: 1,
              amount: newTotal.mul(0.5),
              description: "Upfront Deposit",
              status: "PENDING",
              dueDate: existingInvoice.dueDate,
            },
            {
              invoiceId: existingInvoice.id,
              order: 2,
              percentage: 50,
              amount: newTotal.mul(0.5),
              description: "Final Balance",
              status: "ON_HOLD",
              dueDate: addDays(existingInvoice.dueDate, 30),
            },
          ],
        });
      }
    }

    // split to normal
    if (existingInvoice.splitPayment && result.data.splitPayment === false) {
      if (hasPaidSchedule) {
        throw new AppError(
          "Split payment cannot be disabled because a schedule has already been paid",
          400,
        );
      }
      await tx.paymentSchedule.deleteMany({ where: { invoiceId: id } });
    }

    if (result.data.splitPayment !== undefined) {
      data.splitPayment = result.data.splitPayment;
    }

    // update
    const invoiceToUpdate = await tx.invoice.update({
      where: { id, userId: req.user.id },
      data,
      include: {
        items: true,
        paymentSchedule: true,
      },
    });

    const business = invoiceToUpdate.businessSnapshot as BusinessSnapshot;

    await activityLog(
      {
        userId: req.user.id,
        description: `Updated invoice ${business.invoicePrefix}${business.invoiceNumber}`,
        type: "INVOICE_UPDATED",
        metadata: {
          invoiceId: invoiceToUpdate.id,
          invoiceSlug: invoiceToUpdate.slug,
        },
      },
      tx,
    );

    return invoiceToUpdate;
  });

  return invoiceUpdate;
};
