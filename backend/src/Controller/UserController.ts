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

export const updadeMe = catchAsync(async (req, res, next) => {});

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
