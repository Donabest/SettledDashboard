import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import type { paramId } from "../lib/type.ts";
import AppError from "../utils/appError.ts";

export const getAllInvoiceNotications = catchAsync(
  async (req: Request, res) => {
    const query = new APIquery(req);

    const where = { userId: req.user.id };
    const [notification, total] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        ...query.prismaPage(),
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
    ]);

    res.status(200).json({
      status: "success",
      length: notification.length,
      data: notification,
      meta: query.meta(total),
    });
  },
);

export const getUnreadInvoiceNotification = catchAsync(
  async (req: Request, res) => {
    const query = new APIquery(req);

    const where = { userId: req.user.id, isRead: false };
    const [unreadNotification, total] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        ...query.prismaPage(),
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
    ]);

    res.status(200).json({
      status: "success",
      length: unreadNotification.length,
      data: unreadNotification,
      meta: query.meta(total),
    });
  },
);

export const markNotificationAsRead = catchAsync(
  async (req: Request<paramId>, res) => {
    const { id } = req.params;
    const unreadNotification = await prisma.notification.findUnique({
      where: { id, userId: req.user.id, isRead: false },
    });

    if (!unreadNotification)
      throw new AppError("Notification not found or already read", 404);

    const markNotification = await prisma.notification.update({
      where: { id: unreadNotification.id },
      data: { isRead: true },
    });

    res.status(200).json({
      status: "success",
      data: markNotification,
    });
  },
);

export const markAllNotificationAsRead = catchAsync(async (req, res) => {
  const markNotification = await prisma.notification.updateMany({
    where: { userId: req.user.id, isRead: false },
    data: { isRead: true },
  });

  res.status(200).json({
    status: "success",
    data: markNotification,
  });
});

export const deleteNotification = catchAsync(
  async (req: Request<paramId>, res) => {
    const { id } = req.params;
    const notificationToDelete = await prisma.notification.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!notificationToDelete)
      throw new AppError("Notification does not exist", 404);

    await prisma.notification.delete({
      where: { id: notificationToDelete.id },
    });

    res.status(204).send();
  },
);
