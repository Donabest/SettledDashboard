import type { Request, Response } from "express";
import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";

export const getAllUser = catchAsync(async (req, res) => {
  const User = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      photo: true,
    },
  });
  res.status(200).json({
    status: "success",
    users: User,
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

export function getUser(req: Request, res: Response) {
  res.status(500).json({
    status: "error",
    message: "This routr is not yet defined",
  });
}
export function createUser(req: Request, res: Response) {
  res.status(500).json({
    status: "error",
    message: "This routr is not yet defined",
  });
}
export function updateUser(req: Request, res: Response) {
  res.status(500).json({
    status: "error",
    message: "This routr is not yet defined",
  });
}
export function deleteUser(req: Request, res: Response) {
  res.status(500).json({
    status: "error",
    message: "This routr is not yet defined",
  });
}
