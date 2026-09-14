import { prisma } from "../lib/client.ts";
import { safeSettingUpdate } from "../schemas/userSettingZodSchema.ts";
import AppError from "../utils/appError.ts";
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

export const updateUserSetting = catchAsync(async (req, res, next) => {
  const result = safeSettingUpdate.safeParse(req.body);
  if (!result.success)
    return next(new AppError(result.error.issues[0].message, 400));

  const userSetting = await prisma.userSettings.update({
    where: { userId: req.user.id },
    data: { ...result.data },
  });
  res.status(200).json({
    status: "success",
    data: userSetting,
  });
});
