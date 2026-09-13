import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import {
  safeClientQuery,
  safeClientUpdate,
} from "../schemas/clientzodSchema.ts";
import AppError from "../utils/appError.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import type { paramId } from "../lib/type.ts";

export const createClient = catchAsync(async (req, res, next) => {
  const result = safeClientQuery.safeParse(req.body);
  if (!result.success)
    return next(new AppError(result.error.issues[0].message, 400));

  const client = await prisma.client.create({
    data: { ...result.data, userId: req.user.id },
  });

  res.status(201).json({
    status: "success",
    data: client,
  });
});

export const getAllMyClient = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req).query();
  const clientQuery = new APIquery(req).clientQuery();
  const clients = await prisma.client.findMany({
    where: {
      userId: req.user.id,
    },
    ...clientQuery,
    ...query,
  });

  res.status(200).json({
    status: "success",
    length: clients.length,
    clients,
  });
});

export const getClient = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const client = await prisma.client.findUnique({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (!client)
      return next(
        new AppError(`There is no client with id: ${req.params.id}`, 400),
      );

    res.status(200).json({
      status: "success",
      client,
    });
  },
);

export const updateClient = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const id = req.params.id;
    const client = await prisma.client.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!client) {
      return next(new AppError(`Can't find an Invoice with an ID:${id}`, 404));
    }

    const result = safeClientUpdate.safeParse(req.body);

    if (!result.success)
      return next(new AppError(result.error.issues[0].message, 400));

    const clientToUpdate = await prisma.client.update({
      where: { id, userId: req.user.id },
      data: result.data,
    });

    res.status(200).json({
      status: "success",
      data: clientToUpdate,
    });
  },
);

export const deleteClient = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const id = req.params.id;

    const client = await prisma.client.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!client) {
      return next(new AppError(`Can't find an Invoice with an ID:${id}`, 404));
    }

    await prisma.client.delete({
      where: { id, userId: req.user.id },
    });

    res.status(204).json({
      status: "success",
      data: null,
    });
  },
);

export const getAllClient = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req).query();
  const clientQuery = new APIquery(req).clientQuery();
  const clients = await prisma.client.findMany({
    ...clientQuery,
    ...query,
  });
  res.status(201).json({
    status: "success",
    length: clients.length,
    clients,
  });
});
