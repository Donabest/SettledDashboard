import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import { safeClientQuery } from "../schemas/clientzodSchema.ts";
import AppError from "../utils/appError.ts";
import { catchAsync } from "../utils/catchAsync.ts";

export const createClient = catchAsync(async (req, res, next) => {
  const result = safeClientQuery.safeParse(req.body);
  if (!result.success)
    return next(new AppError(result.error.issues[0].message, 400));

  const client = await prisma.client.create({
    data: { ...result.data, userId: req.user.id },
  });

  res.status(200).json({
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
