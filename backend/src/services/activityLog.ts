import { Prisma, type ActivityType } from "../../generated/prisma/client.js";

type activityLogType = {
  userId: string;
  type: ActivityType;
  description: string;
  metadata?: Prisma.InputJsonValue;
};

export async function activityLog(
  data: activityLogType,
  db: Prisma.TransactionClient,
) {
  await db.activity.create({
    data,
  });
}
