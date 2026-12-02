import { prisma } from "../lib/client.ts";
import { safeSettingUpdate } from "../schemas/userSettingZodSchema.ts";
import AppError from "../utils/appError.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import { S3Client } from "@aws-sdk/client-s3";
import multerS3 from "multer-s3";
import multer from "multer";
import { activityLog } from "../services/activityLog.ts";
import { safeUserSelect } from "../helper/userSelect.ts";

export const getUserSetting = catchAsync(async (req, res) => {
  const userSetting = await prisma.userSettings.upsert({
    where: { userId: req.user.id },
    create: { userId: req.user.id },
    update: {},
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

  const userSetting = await prisma.$transaction(async (tx) => {
    const userSettingToUpdate = await tx.userSettings.update({
      where: { userId: req.user.id },
      data: { ...result.data },
    });

    await activityLog(
      {
        userId: req.user.id,
        type: "SETTINGS_UPDATED",
        description: "Updated account details",
      },
      tx,
    );

    return userSettingToUpdate;
  });
  res.status(200).json({
    status: "success",
    data: userSetting,
  });
});

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

// 1. Initialize AWS S3 Client (v3)
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

// 2. Configure Multer-S3 Storage Engine
export const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.AWS_BUCKET_NAME || "",
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname });
    },
    key: (req, file, cb) => {
      const fileName = `logo/${req.user.id}/business-logo`;
      cb(null, fileName);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
});

export const uploadProfile = multer({
  storage: multerS3({
    s3,
    bucket: process.env.AWS_BUCKET_NAME || "",
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: (req, file, cb) => cb(null, { fieldName: file.fieldname }),
    key: (req, _file, cb) => cb(null, `profile/${req.user.id}/profile-photo`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) cb(null, true);
    else cb(null, false);
  },
});

export const uploadBusinessLogo = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new AppError("Please upload a valid JPEG, PNG, or WebP image.", 400);
  }

  // update usersetting database
  await prisma.userSettings.update({
    where: { userId: req.user.id },
    data: { logoUrl: req.file.location },
  });

  //req.file.location is valid TypeScript because of type augmentation!
  res.status(200).json({
    status: "success",
    message: "Business logo uploaded successfully.",
    fileUrl: req.file.location,
    s3Key: req.file.key,
  });
});

export const uploadProfilePhoto = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new AppError("Please upload a valid JPEG, PNG, or WebP image.", 400);
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { photo: req.file.location },
    select: safeUserSelect,
  });

  res.status(200).json({
    status: "success",
    data: { user },
  });
});
