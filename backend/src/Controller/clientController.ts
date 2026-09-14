import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import {
  safeClientQuery,
  safeClientUpdate,
} from "../schemas/clientzodSchema.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import * as factory from "./handleFactory.ts";

export const createClient = factory.createOne(safeClientQuery, prisma.client);

export const getClient = factory.getOne(prisma.client);

export const updateClient = factory.updateOne(prisma.client, safeClientUpdate);

export const deleteClient = factory.deleteOne(prisma.client);

export const getAllMyClient = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req).query();
  const clientQuery = new APIquery(req).clientQuery();
  const clients = await prisma.client.findMany({
    where: { userId: req.user.id },
    ...clientQuery,
    ...query,
  });

  res.status(200).json({
    status: "success",
    length: clients.length,
    clients,
  });
});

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
