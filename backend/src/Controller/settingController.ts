import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";

export const getUserSetting = catchAsync(async (req, res, next) => {
  const userSetting = await prisma.userSettings.findUnique({
    where: { userId: req.user.id },
  });

  res.status(200).json({
    status: "success",
    userSetting,
  });
});

export const updateUserSetting = catchAsync(async (req, res, next) => {});
