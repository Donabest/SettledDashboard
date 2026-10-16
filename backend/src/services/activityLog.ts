import type { DefaultArgs } from "@prisma/client/runtime/client";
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
  db: Omit<
    PrismaClient<never, undefined, DefaultArgs>,
    "$connect" | "$disconnect" | "$on" | "$use" | "$extends"
  >,
) {
  await db.activity.create({
    data,
  });
}
