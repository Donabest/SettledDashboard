import type z from "zod";
import slugify from "slugify";
import { nanoid } from "nanoid";
import type { Request } from "express";
import type { paramId } from "../lib/type.ts";

import AppError from "../utils/appError.ts";
import { catchAsync } from "../utils/catchAsync.ts";

type CreateModel = {
  create: (args: { data: any }) => Promise<any>;
};

type findModel = {
  findUnique: (arg: { where: any }) => Promise<any>;
};
type findAndUpdateModel = {
  findUnique: (arg: { where: any }) => Promise<any>;
  update: (arg: { where: any; data: any }) => Promise<any>;
};
type findAndDeleteModel = {
  findUnique: (arg: { where: any }) => Promise<any>;
  delete: (arg: { where: any }) => Promise<any>;
};

export const createOne = (
  safeSchema: z.ZodType<Record<string, any>>,
  model: CreateModel,
) =>
  catchAsync(async (req, res, next) => {
    const result = safeSchema.safeParse(req.body);

    if (!result.success) {
      return next(new AppError(result.error.issues[0].message, 400));
    }

    const slug =
      result.data.title &&
      slugify(`${result.data.title}-${nanoid(10)}`, { lower: true });

    const doc = await model.create({
      data: {
        ...result.data,
        userId: req.user.id,
        slug,
      },
    });

    res.status(201).json({
      status: "success",
      data: doc,
    });
  });

export const getOne = (model: findModel) =>
  catchAsync(async (req: Request<paramId>, res, next) => {
    const { id } = req.params;

    const doc = await model.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!doc) return next(new AppError(`There is no doc with id: ${id}`, 400));

    res.status(200).json({
      status: "success",
      data: doc,
    });
  });

export const updateOne = (
  model: findAndUpdateModel,
  safeSchema: z.ZodType<Record<string, any>>,
) =>
  catchAsync(async (req: Request<paramId>, res, next) => {
    const id = req.params.id;
    const doc = await model.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!doc) {
      return next(new AppError(`Can't find an doc with an ID:${id}`, 404));
    }

    const result = safeSchema.safeParse(req.body);

    if (!result.success)
      return next(new AppError(result.error.issues[0].message, 400));

    const docToUpdate = await model.update({
      where: { id, userId: req.user.id },
      data: result.data,
    });

    res.status(200).json({
      status: "success",
      data: docToUpdate,
    });
  });

export const deleteOne = (model: findAndDeleteModel) =>
  catchAsync(async (req: Request<paramId>, res, next) => {
    const id = req.params.id;

    const doc = await model.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!doc) {
      return next(new AppError(`Can't find an doc with an ID:${id}`, 404));
    }

    await model.delete({
      where: { id, userId: req.user.id },
    });

    res.status(204).json({
      status: "success",
      data: null,
    });
  });
