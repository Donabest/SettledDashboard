import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import {
  safeClientQuery,
  safeClientUpdate,
} from "../schemas/clientzodSchema.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import AppError from "../utils/appError.ts";
import { activityLog } from "../services/activityLog.ts";
import type { paramId } from "../lib/type.ts";
import { createNotication } from "../services/notification.ts";

export const getClient = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const client = await prisma.client.findUnique({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        invoices: {
          where: { userId: req.user.id },
          orderBy: { issueDate: "desc" },
          select: {
            id: true,
            title: true,
            number: true,
            invRef: true,
            status: true,
            total: true,
            dueDate: true,
            issueDate: true,
            businessSnapshot: true,
          },
        },
      },
    });

    if (!client) {
      return next(
        new AppError(`Can't find client with an ID:${req.params.id}`, 404),
      );
    }

    const totalBilled = client.invoices.reduce(
      (total, invoice) => total + Number(invoice.total),
      0,
    );

    res.status(200).json({
      status: "success",
      data: {
        ...client,
        invoiceCount: client.invoices.length,
        totalBilled,
      },
    });
  },
);

export const createClient = catchAsync(async (req, res, next) => {
  const result = safeClientQuery.safeParse(req.body);

  if (!result.success) {
    return next(new AppError(result.error.issues[0].message, 400));
  }

  const newClient = await prisma.$transaction(async (tx) => {
    const client = await tx.client.create({
      data: {
        ...result.data,
        userId: req.user.id,
      },
    });

    await activityLog(
      {
        userId: req.user.id,
        description: `${client.name} was added to your client list.`,
        type: "CLIENT_CREATED",
      },
      tx,
    );

    await createNotication(
      {
        userId: req.user.id,
        type: "CLIENT_CREATED",
        title: "New client added",
        message: `${client.name} was added to your client list.`,
        actionUrl: "/Clients",
        referenceId: client.id,
      },
      tx,
    );

    return client;
  });

  res.status(201).json({
    status: "success",
    data: newClient,
  });
});

export const updateClient = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const client = await prisma.client.findUnique({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!client) {
      return next(
        new AppError(`Can't find client with an ID:${req.params.id}`, 404),
      );
    }

    const result = safeClientUpdate.safeParse(req.body);

    if (!result.success)
      return next(new AppError(result.error.issues[0].message, 400));

    const updatedClient = await prisma.$transaction(async (tx) => {
      const clientToUpdate = await tx.client.update({
        where: { id: req.params.id, userId: req.user.id },
        data: result.data,
      });

      await activityLog(
        {
          userId: req.user.id,
          description: `${client.name} was information was updataed.`,
          type: "CLIENT_UPDATED",
        },
        tx,
      );

      return clientToUpdate;
    });

    res.status(200).json({
      status: "success",
      data: updatedClient,
    });
  },
);

export const deleteClient = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const client = await prisma.client.findUnique({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!client) {
      return next(
        new AppError(`Can't find client with an ID:${req.params.id}`, 404),
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.client.delete({
        where: { id: req.params.id, userId: req.user.id },
      });

      await activityLog(
        {
          userId: req.user.id,
          description: `${client.name} was removed from your client list.`,
          type: "CLIENT_DELETED",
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

export const getAllMyClient = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req);
  const { where, orderBy } = new APIquery(req).clientQuery();

  const [clients, total, totalClientsInvoices] = await prisma.$transaction([
    prisma.client.findMany({
      where,
      orderBy,
      ...query.prismaPage(),
    }),
    prisma.client.count({ where }),
    prisma.invoice.count({ where: { userId: req.user.id } }),
  ]);

  const ids = clients.map((c) => c.id);

  const grouped = await prisma.invoice.groupBy({
    by: ["clientId"],
    where: { userId: req.user.id, clientId: { in: ids } },
    _sum: { total: true },
    _count: { _all: true },
  });

  const stats = new Map(grouped.map((g) => [g.clientId, g]));

  const data = clients.map((c) => {
    const s = stats.get(c.id);
    return {
      ...c,
      invoiceCount: s?._count._all ?? 0,
      totalBilled: Number(s?._sum.total ?? 0),
    };
  });

  res.status(200).json({
    status: "success",
    length: clients.length,
    clients: data,
    meta: { ...query.meta(total), totalClientsInvoices },
  });
});

export const getAllClient = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req);
  const clientQuery = new APIquery(req).clientQuery();
  const [clients, total] = await prisma.$transaction([
    prisma.client.findMany({
      ...clientQuery,
      ...query.pagination,
    }),
    prisma.client.count(),
  ]);
  res.status(201).json({
    status: "success",
    length: clients.length,
    clients,
    meta: query.meta(total),
  });
});
