import type { Request } from "express";
import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import AppError from "../utils/appError.ts";
import { safeUserSelect } from "../helper/userSelect.ts";
import { updateMeSchema } from "../schemas/authzodSchema.ts";
import type { paramId } from "../lib/type.ts";
import { activityLog } from "../services/activityLog.ts";
import { APIquery } from "../helper/APIquery.ts";

export const getAllUser = catchAsync(async (req: Request, res) => {
  const query = new APIquery(req);

  const [User, total] = await prisma.$transaction([
    prisma.user.findMany({
      select: safeUserSelect,
      ...query.prismaPage(),
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.count(),
  ]);

  res.status(200).json({
    status: "success",
    users: User,
    meta: query.meta(total),
  });
});

export const getMe = catchAsync(async (req, res, next) => {
  const user = await prisma.user.findFirst({
    where: { id: req.user.id },
    select: safeUserSelect,
  });

  res.status(200).json({
    status: "Success",
    user,
  });
});

export const updateMe = catchAsync(async (req, res, next) => {
  const safeUpdateUser = updateMeSchema.safeParse(req.body);

  if (!safeUpdateUser.success) {
    return next(new AppError(safeUpdateUser.error.issues[0].message, 400));
  }

  const updateUser = await prisma.$transaction(async (tx) => {
    const userToUpdate = await tx.user.update({
      where: {
        id: req.user.id,
      },
      data: safeUpdateUser.data,
      select: safeUserSelect,
    });

    await activityLog(
      {
        userId: req.user.id,
        description: "Updated account details",
        type: "USER_PROFILE_UPDATED",
      },
      tx,
    );

    return userToUpdate;
  });

  res.status(200).json({
    status: "success",
    data: {
      user: updateUser,
    },
  });
});

export const deleteMe = catchAsync(async (req, res, next) => {
  const id = req.user.id;
  await prisma.user.update({
    where: { id },
    data: { active: false },
  });

  res.status(204).json({
    status: "success",
    user: null,
  });
});

export const deleteMyAccount = catchAsync(async (req, res) => {
  const userId = req.user.id;

  await prisma.$transaction(async (tx) => {
    await tx.payment.deleteMany({ where: { userId } });
    await tx.invoice.deleteMany({ where: { userId } });
    await tx.client.deleteMany({ where: { userId } });
    await tx.user.delete({ where: { id: userId } });
  });

  res.status(204).json({ status: "success", user: null });
});

export const deleteUser = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const { id } = req.params;
    const deleteUser = await prisma.user.delete({ where: { id } });

    if (deleteUser.role === "Admin") {
      throw new AppError("Admins cannot delete other admins", 403);
    }

    if (!deleteUser)
      return next(new AppError(`No User with that id: ${id}`, 400));

    res.status(204).json({
      status: "success",
      user: null,
    });
  },
);
