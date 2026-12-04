import type { Request } from "express";
import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import { APIquery, SendExtraInvoice } from "../helper/APIquery.ts";
import type {
  BusinessSnapshot,
  clientSnapshot,
  paramId,
  paramSlug,
} from "../lib/type.ts";
import AppError from "../utils/appError.ts";
import * as service from "../services/invoiceService.ts";
import Email from "../utils/email.ts";
import { activityLog } from "../services/activityLog.ts";
import { generateInvoicePdf } from "../services/invoicePdfService.ts";
import { safeInvoicePaymentOptionsQuery } from "../schemas/queryzodSchema.ts";
import { createNotication } from "../services/notification.ts";

export const createInvoice = catchAsync(async (req: Request, res) => {
  const invoice = await service.invoiceService(req);

  res.status(200).json({
    status: "success",
    invoices: invoice,
  });
});

export const updateInvoice = catchAsync(async (req: Request<paramId>, res) => {
  const updateInvoice = await service.updateInvoice(req);
  res.status(200).json({
    status: "success",
    updateInvoice,
  });
});

export const getInvoice = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const { id } = req.params;

    const invoice = await prisma.invoice.findUnique({
      where: { id, userId: req.user.id },
      include: {
        items: true,
        paymentSchedule: true,
        payments: {
          select: {
            status: true,
            id: true,
            invoiceId: true,
            reference: true,
            amount: true,
            channel: true,
          },
        },
      },
    });

    if (!invoice)
      return next(new AppError(`There is no invoice with id: ${id}`, 404));

    res.status(200).json({
      status: "success",
      data: invoice,
    });
  },
);

export const deleteInvoice = catchAsync(async (req: Request<paramId>, res) => {
  const id = req.params.id;

  await prisma.$transaction(async (tx) => {
    const invoice = await tx.invoice.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!invoice) {
      throw new AppError(`Can't find an invoice with an ID:${id}`, 404);
    }

    if (invoice.status === "PAID" || invoice.status === "PARTIALLY_PAID") {
      throw new AppError(
        "Paid or partially paid invoices can't be deleted",
        409,
      );
    }

    const business = invoice.businessSnapshot as BusinessSnapshot;
    await tx.invoice.delete({
      where: { id, userId: req.user.id },
    });
    await activityLog(
      {
        userId: req.user.id,
        type: "INVOICE_DELETED",
        description: `Deleted invoice ${business.invoicePrefix}${business.invoiceNumber}`,
      },
      tx,
    );
  });

  res.status(204).json({
    status: "success",
    data: null,
  });
});

export const getViewInvoice = catchAsync(
  async (req: Request<paramSlug>, res, next) => {
    const { slug } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { slug },
      include: {
        items: true,
        paymentSchedule: { orderBy: { order: "asc" } },
        user: {
          select: {
            userSettings: {
              select: { paystackSubaccountCode: true },
            },
          },
        },
        payments: {
          where: { status: "SUCCESS" },
          select: { id: true, amount: true, status: true, channel: true },
        },
      },
    });

    if (!invoice)
      return next(new AppError(`Invoice with (${slug}) doesn't exist`, 400));

    await prisma.$transaction(async (tx) => {
      const viewInvoice = await tx.invoice.updateMany({
        where: {
          id: invoice.id,
          invoiceViewAt: null,
        },
        data: {
          invoiceViewAt: new Date(),
        },
      });

      if (viewInvoice.count === 1) {
        const business = invoice.businessSnapshot as BusinessSnapshot;
        await activityLog(
          {
            userId: invoice.userId,
            type: "INVOICE_VIEWED",
            description: `Invoice ${business.invoicePrefix}${business.invoiceNumber} was viewed`,
            metadata: {
              invoiceId: invoice.id,
              invoiceSlug: invoice.slug,
            },
          },
          tx,
        );
        await createNotication(
          {
            userId: invoice.userId,
            type: "INVOICE_VIEWED",
            title: "Invoice viewed",
            message: `Invoice ${business.invoicePrefix}${business.invoiceNumber} was viewed by your client.`,
            actionUrl: `/Invoices/public/${invoice.slug}`,
            referenceId: invoice.id,
          },
          tx,
        );
      }
    });

    const { user, ...publicInvoice } = invoice;
    res.status(200).json({
      status: "success",
      invoice: {
        ...publicInvoice,
        onlinePaymentAvailable: Boolean(
          user.userSettings?.paystackSubaccountCode,
        ),
        ...(invoice.status !== "PAID" && {
          isOverdue: new Date(invoice.dueDate) < new Date(),
        }),

        ...(invoice.status !== "PAID" && {
          daysUntilDue: Math.ceil(
            (new Date(invoice.dueDate).getTime() - new Date().getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        }),
      },
    });
  },
);

export const getAllMyInvoice = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req);
  const { where, orderBy } = new APIquery(req).invoiceQuery();
  const finalWhere = { AND: [where, { userId: req.user.id }] };

  const [invoices, total] = await prisma.$transaction([
    prisma.invoice.findMany({
      where: finalWhere,
      orderBy,
      ...query.prismaPage(),
      include: {
        items: true,
        paymentSchedule: true,
        payments: {
          select: {
            status: true,
            id: true,
            invoiceId: true,
            reference: true,
            amount: true,
            channel: true,
          },
        },
      },
    }),
    prisma.invoice.count({ where: finalWhere }),
  ]);

  SendExtraInvoice(invoices, res, query.meta(total));
});

export const getPaymentOptions = catchAsync(async (req: Request, res, next) => {
  const parsed = safeInvoicePaymentOptionsQuery.safeParse(req.query);
  if (!parsed.success) {
    return next(new AppError(parsed.error.issues[0].message, 400));
  }

  const { page = 1, limit = 100, search } = parsed.data;
  const searchFilter = search
    ? {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { invRef: { contains: search, mode: "insensitive" as const } },
          { number: { contains: search, mode: "insensitive" as const } },
          {
            clientSnapshot: {
              path: ["name"],
              string_contains: search,
            },
          },
        ],
      }
    : undefined;
  const where = {
    userId: req.user.id,
    status: {
      in: ["UNPAID", "PARTIALLY_PAID"] as ["UNPAID", "PARTIALLY_PAID"],
    },
    ...(searchFilter && { AND: [searchFilter] }),
  };

  const [invoices, total] = await prisma.$transaction([
    prisma.invoice.findMany({
      where,
      orderBy: { issueDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        title: true,
        number: true,
        invRef: true,
        status: true,
        total: true,
        splitPayment: true,
        clientSnapshot: true,
        businessSnapshot: true,
        paymentSchedule: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            amount: true,
            description: true,
            dueDate: true,
            percentage: true,
            status: true,
          },
        },
      },
    }),
    prisma.invoice.count({ where }),
  ]);

  res.status(200).json({
    status: "success",
    data: invoices,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getAllInvoice = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req);
  const { where, orderBy } = new APIquery(req).invoiceQuery();
  const finalWhere = { AND: [where, { userId: req.user.id }] };

  const [invoices, total] = await prisma.$transaction([
    prisma.invoice.findMany({
      where: finalWhere,
      orderBy,
      ...query.prismaPage(),
      include: {
        items: true,
        paymentSchedule: true,
        payments: {
          select: {
            status: true,
            id: true,
            invoiceId: true,
            reference: true,
            amount: true,
            channel: true,
          },
        },
      },
    }),
    prisma.invoice.count({ where: finalWhere }),
  ]);

  SendExtraInvoice(invoices, res, query.meta(total));
});

export const sendInvoiceEmailToClient = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const invoice = await prisma.invoice.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!invoice)
      throw new AppError(`No invoice with an id: ${req.params.id}`, 400);

    const business = invoice.businessSnapshot as BusinessSnapshot;
    const client = invoice.clientSnapshot as clientSnapshot;
    const invoicePrefix =
      typeof business.invoicePrefix === "string" &&
      business.invoicePrefix.trim()
        ? business.invoicePrefix.trim()
        : "INV-";
    const invoiceNumber = String(
      business.invoiceNumber ?? invoice.number,
    ).trim();
    const invoiceRef =
      invoice.invRef?.trim() ||
      (invoiceNumber.startsWith(invoicePrefix)
        ? invoiceNumber
        : `${invoicePrefix}${invoiceNumber}`);

    const emailInvoice = {
      id: invoice.id,
      clientName: client.name,
      invoiceRef,
      status: invoice.status,
      invoiceTitle: invoice.title,
      total: invoice.total,
      dueDate: invoice.dueDate.toLocaleString(),
      businessName: business.businessName ?? invoice.user.name,
      note: invoice.notes,
      slug: invoice.slug,
    };

    const pdf = await generateInvoicePdf(invoice.id, req.user.id);

    await new Email({
      name: business.businessName ?? invoice.user.name,
      email: client.email,
      subject: "You have received an invoice",
    }).sendInvoiceEmail(emailInvoice, pdf);

    await activityLog(
      {
        userId: req.user.id,
        description: `${emailInvoice.invoiceRef} sent to ${emailInvoice.clientName}`,
        type: "INVOICE_SENT",
      },
      prisma,
    );
    res.status(200).json({
      status: "success",
      message: "Invoice sent successfully",
    });
  },
);
