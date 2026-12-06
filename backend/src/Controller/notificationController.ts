import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import type { paramId } from "../lib/type.ts";
import AppError from "../utils/appError.ts";
import { safeNotificationQuery } from "../schemas/queryzodSchema.ts";

async function normalizeInvoiceActionUrls<
  T extends { actionUrl: string | null; referenceId: string | null },
>(notifications: T[], userId: string) {
  const legacyIds = notifications
    .filter(
      (item) =>
        item.actionUrl?.startsWith("/Invoices/") &&
        !item.actionUrl.startsWith("/Invoices/public/"),
    )
    .map((item) => item.referenceId)
    .filter((id): id is string => Boolean(id));
  if (legacyIds.length === 0) return notifications;

  const invoices = await prisma.invoice.findMany({
    where: { userId, id: { in: legacyIds } },
    select: { id: true, slug: true },
  });
  const slugById = new Map(
    invoices.map((invoice) => [invoice.id, invoice.slug]),
  );
  return notifications.map((item) => {
    const slug = item.referenceId ? slugById.get(item.referenceId) : undefined;
    return slug
      ? { ...item, actionUrl: `/Invoices/public/${encodeURIComponent(slug)}` }
      : item;
  });
}

export const getAllInvoiceNotications = catchAsync(
  async (req: Request, res) => {
    const query = new APIquery(req);
    const parsed = safeNotificationQuery.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0].message, 400);
    }

    const where = {
      userId: req.user.id,
      ...(parsed.data.search && {
        OR: [
          {
            title: {
              contains: parsed.data.search,
              mode: "insensitive" as const,
            },
          },
          {
            message: {
              contains: parsed.data.search,
              mode: "insensitive" as const,
            },
          },
        ],
      }),
    };
    const [notification, total] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        ...query.prismaPage(),
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
    ]);

    const normalizedNotifications = await normalizeInvoiceActionUrls(
      notification,
      req.user.id,
    );
    res.status(200).json({
      status: "success",
      length: notification.length,
      data: normalizedNotifications,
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

    const normalizedNotifications = await normalizeInvoiceActionUrls(
      unreadNotification,
      req.user.id,
    );
    res.status(200).json({
      status: "success",
      length: unreadNotification.length,
      data: normalizedNotifications,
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
