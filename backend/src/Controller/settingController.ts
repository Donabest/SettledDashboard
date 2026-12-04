import { prisma } from "../lib/client.ts";
import { safeSettingUpdate } from "../schemas/userSettingZodSchema.ts";
import AppError from "../utils/appError.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import multerS3 from "multer-s3";
import multer from "multer";
import { activityLog } from "../services/activityLog.ts";
import { safeUserSelect } from "../helper/userSelect.ts";
import type { Request } from "express";
import {
  deactivatePaystackSubaccount,
  listPaystackBanks,
  resolvePaystackAccount,
  savePaystackSubaccount,
} from "../services/paystackAccountService.ts";
import {
  connectPaystackAccountSchema,
  paystackBankAccountSchema,
} from "../schemas/paystackAccountSchema.ts";

export const getUserSetting = catchAsync(async (req, res) => {
  const userSetting = await prisma.userSettings.upsert({
    where: { userId: req.user.id },
    create: { userId: req.user.id },
    update: {},
  });

  const { paystackSubaccountCode, ...safeSettings } = userSetting;

  res.status(200).json({
    status: "success",
    userSetting: {
      ...safeSettings,
      paystackConnected: Boolean(paystackSubaccountCode),
    },
  });
});

export const updateUserSetting = catchAsync(async (req, res, next) => {
  const result = safeSettingUpdate.safeParse(req.body);
  if (!result.success)
    return next(new AppError(result.error.issues[0].message, 400));

  const currentSetting = await prisma.userSettings.findUnique({
    where: { userId: req.user.id },
    select: {
      paystackSubaccountCode: true,
      bankName: true,
      accountName: true,
      accountNumber: true,
    },
  });
  if (
    currentSetting?.paystackSubaccountCode &&
    ((result.data.bankName !== undefined &&
      result.data.bankName !== currentSetting.bankName) ||
      (result.data.accountName !== undefined &&
        result.data.accountName !== currentSetting.accountName) ||
      (result.data.accountNumber !== undefined &&
        result.data.accountNumber !== currentSetting.accountNumber))
  ) {
    return next(
      new AppError(
        "Reconnect your Paystack settlement account before changing these bank details.",
        409,
      ),
    );
  }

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
  const { paystackSubaccountCode, ...safeSettings } = userSetting;
  res.status(200).json({
    status: "success",
    data: {
      ...safeSettings,
      paystackConnected: Boolean(paystackSubaccountCode),
    },
  });
});

export const getPaystackBanks = catchAsync(async (_req, res) => {
  res.status(200).json({ status: "success", data: await listPaystackBanks() });
});

export const resolvePaystackBankAccount = catchAsync(async (req, res, next) => {
  const parsed = paystackBankAccountSchema.safeParse(req.body);
  if (!parsed.success) {
    return next(new AppError(parsed.error.issues[0].message, 400));
  }

  const account = await resolvePaystackAccount(
    parsed.data.bankCode,
    parsed.data.accountNumber,
  );
  res.status(200).json({ status: "success", data: account });
});

export const connectPaystackAccount = catchAsync(async (req, res, next) => {
  const parsed = connectPaystackAccountSchema.safeParse(req.body);
  if (!parsed.success) {
    return next(new AppError(parsed.error.issues[0].message, 400));
  }

  const { bankCode, accountNumber, expectedAccountName } = parsed.data;
  const [account, banks, user, currentSettings] = await Promise.all([
    resolvePaystackAccount(bankCode, accountNumber),
    listPaystackBanks(),
    prisma.user.findUnique({
      where: { id: req.user.id },
      select: { name: true, email: true, phone: true },
    }),
    prisma.userSettings.findUnique({
      where: { userId: req.user.id },
      select: { paystackSubaccountCode: true },
    }),
  ]);

  const normalizeName = (value: string) =>
    value.replace(/\s+/g, "").toLocaleUpperCase();
  if (
    normalizeName(account.account_name) !== normalizeName(expectedAccountName)
  ) {
    return next(
      new AppError(
        "The verified account name changed. Verify the account again before connecting it.",
        409,
      ),
    );
  }
  const bank = banks.find((item) => item.code === bankCode);
  if (!bank) return next(new AppError("Select a valid Nigerian bank", 400));
  if (!user) return next(new AppError("Account not found", 404));

  const accountName = account.account_name.trim();
  const setting = await prisma.userSettings.findUnique({
    where: { userId: req.user.id },
    select: { businessName: true },
  });
  const subaccountCode = await savePaystackSubaccount(
    {
      businessName: setting?.businessName?.trim() || user.name,
      bankCode,
      accountNumber,
      email: user.email,
      name: user.name,
      phone: user.phone,
    },
    currentSettings?.paystackSubaccountCode,
  );

  const updated = await prisma.$transaction(async (tx) => {
    const userSetting = await tx.userSettings.upsert({
      where: { userId: req.user.id },
      create: {
        userId: req.user.id,
        bankCode,
        bankName: bank.name,
        accountName,
        accountNumber,
        paystackSubaccountCode: subaccountCode,
      },
      update: {
        bankCode,
        bankName: bank.name,
        accountName,
        accountNumber,
        paystackSubaccountCode: subaccountCode,
      },
    });
    await activityLog(
      {
        userId: req.user.id,
        type: "SETTINGS_UPDATED",
        description: "Connected a Paystack settlement account",
      },
      tx,
    );
    return userSetting;
  });

  res.status(200).json({
    status: "success",
    data: {
      bankName: updated.bankName,
      accountName: updated.accountName,
      accountNumber: updated.accountNumber,
      paystackConnected: true,
    },
  });
});

export const disconnectPaystackAccount = catchAsync(async (req, res) => {
  const settings = await prisma.userSettings.findUnique({
    where: { userId: req.user.id },
    select: { paystackSubaccountCode: true },
  });

  if (settings?.paystackSubaccountCode) {
    await deactivatePaystackSubaccount(settings.paystackSubaccountCode);
    await prisma.userSettings.update({
      where: { userId: req.user.id },
      data: { paystackSubaccountCode: null, bankCode: null },
    });
  }
  res
    .status(200)
    .json({ status: "success", data: { paystackConnected: false } });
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

export const getSettingImage = catchAsync(
  async (req: Request<{ kind: string }>, res) => {
    const kind = req.params.kind;
    if (kind !== "profile" && kind !== "logo") {
      throw new AppError("Image not found", 404);
    }

    const hasImage =
      kind === "profile"
        ? Boolean(
            await prisma.user
              .findUnique({
                where: { id: req.user.id },
                select: { photo: true },
              })
              .then((user) => user?.photo),
          )
        : Boolean(
            await prisma.userSettings
              .findUnique({
                where: { userId: req.user.id },
                select: { logoUrl: true },
              })
              .then((settings) => settings?.logoUrl),
          );

    if (!hasImage) throw new AppError("Image not found", 404);

    const key =
      kind === "profile"
        ? `profile/${req.user.id}/profile-photo`
        : `logo/${req.user.id}/business-logo`;
    let object;
    try {
      object = await s3.send(
        new GetObjectCommand({
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: key,
        }),
      );
    } catch (error) {
      const code = (error as { name?: string }).name;
      if (code === "AccessDenied") {
        throw new AppError(
          "Image storage denied read access. Grant s3:GetObject for this bucket.",
          503,
        );
      }
      if (code === "NoSuchKey" || code === "NotFound") {
        throw new AppError("The uploaded image was not found in storage.", 404);
      }
      throw error;
    }
    const bytes = await object.Body?.transformToByteArray();
    if (!bytes) throw new AppError("Image could not be retrieved", 404);

    res
      .status(200)
      .set("Cache-Control", "private, no-store")
      .type(object.ContentType ?? "application/octet-stream")
      .send(Buffer.from(bytes));
  },
);
