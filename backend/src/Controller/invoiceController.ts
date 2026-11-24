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
      return next(new AppError(`There is no invoice with id: ${id}`, 400));

    res.status(200).json({
      status: "success",
      data: invoice,
    });
  },
);

export const deleteInvoice = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const id = req.params.id;

    const invoice = await prisma.invoice.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!invoice) {
      return next(new AppError(`Can't find an invoice with an ID:${id}`, 404));
    }

    if (invoice.status === "PAID")
      throw new AppError("Can't delete already paid invoice", 404);

    const business = invoice.businessSnapshot as BusinessSnapshot;

    await prisma.$transaction(async (tx) => {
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
  },
);

export const getViewInvoice = catchAsync(
  async (req: Request<paramSlug>, res, next) => {
    const { slug } = req.params;
    const invoice = await prisma.invoice.findUnique({ where: { slug } });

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
            },
          },
          tx,
        );
      }
    });

    res.status(200).json({
      status: "success",
      invoice: {
        ...invoice,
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
  const { where, orderBy, search } = new APIquery(req).invoiceQuery();
  const searchFilter = search
    ? {
        OR: [
          {
            clientSnapshot: { contains: search, mode: "insensitive" as const },
            title: { contains: search, mode: "insensitive" as const },
            status: { contains: search, mode: "insensitive" as const },
            number: { contains: search, mode: "insensitive" as const },
          },
        ],
      }
    : "";

  const finalFilter = { AND: [where, searchFilter] };

  const [invoices, total] = await prisma.$transaction([
    prisma.invoice.findMany({
      where: {
        finalFilter,
        userId: req.user.id,
      },
      orderBy,
      ...query.pagination(),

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
    prisma.invoice.count({ where }),
  ]);

  SendExtraInvoice(invoices, res, query.meta(total));
});

export const getAllInvoice = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req);
  const { where, orderBy, search } = new APIquery(req).invoiceQuery();
  const [invoices, total] = await prisma.$transaction([
    prisma.invoice.findMany({
      where: {
        ...where,
        ...(search
          ? {
              clientSnapshot: {
                path: ["name"],
                string_contains: search,
                mode: "insensitive",
              },
            }
          : {}),
      },
      orderBy,
      ...query.pagination(),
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
    prisma.invoice.count({ where }),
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

    const emailInvoice = {
      id: invoice.id,
      clientName: client.name,
      invoiceNumber: business.invoiceNumber,
      invoicePrefix: business.invoicePrefix,
      status: invoice.status,
      invoiceTitle: invoice.title,
      total: invoice.total,
      dueDate: invoice.dueDate.toLocaleString(),
      businessName: business.businessName ?? invoice.user.name,
      note: invoice.notes,
      slug: invoice.slug,
    };

    await new Email({
      name: business.businessName ?? invoice.user.name,
      email: client.email,
      subject: "You have received an invoice",
    }).sendInvoiceEmail(emailInvoice);

    await activityLog(
      {
        userId: req.user.id,
        description: `${emailInvoice.invoicePrefix}${emailInvoice.invoiceNumber} sent to ${emailInvoice.clientName}`,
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
