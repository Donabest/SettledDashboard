import {
  Prisma,
  PrismaClient,
  type ActivityType,
} from "../../generated/prisma/client.js";

type activityLogType = {
  userId: string;
  type: ActivityType;
  description: string;
  metadata?: Prisma.InputJsonValue;
};

export async function activityLog(
  data: activityLogType,
  db: Prisma.TransactionClient | PrismaClient,
) {
  await db.activity.create({
    data,
  });
}
