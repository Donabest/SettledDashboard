import { hash } from "bcrypt-ts";
import { OAuth2Client } from "google-auth-library";
import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { safeUserSelect } from "../helper/userSelect.ts";
import { prisma } from "../lib/client.ts";
import { correctPassword } from "../lib/passwordCompare.ts";
import AppError from "../utils/appError.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import crypto from "crypto";
import {
  resetPasswordSchema,
  signUpUserSchema,
  updateMypasswordSchema,
} from "../schemas/authzodSchema.ts";
import Email from "../utils/email.ts";
import { activityLog } from "../services/activityLog.ts";
import { getFrontendOrigin, getFrontendUrl } from "../utils/frontendUrl.ts";

type tokenType = {
  token: string;
};

type AuthUser = {
  id: string;
  name: string;
};

type UserRole = "User" | "Admin";

interface AuthTokenPayload extends JwtPayload {
  id: string;
}

function tokenGenerator(id: string) {
  return jwt.sign({ id }, process.env.JWT_SECRET!, {
    expiresIn: "7d",
  });
}

function createSignIn(user: AuthUser, res: Response, statusCode: number) {
  const token = tokenGenerator(user.id);

  const cookiesOption = {
    httpOnly: true,
    expires: new Date(
      Date.now() +
        Number(process.env.JWT_COOKIES_EXPIRES!) * 24 * 60 * 60 * 1000,
    ),
    secure: false,
  };

  if (process.env.NODE_ENV === "production") cookiesOption.secure = true;

  res.cookie("jwt", token, cookiesOption);

  res.status(statusCode).json({
    token,
    status: "Success",
    user,
  });
}

export const signUp = catchAsync(async (req, res, next) => {
  const safeUser = signUpUserSchema.safeParse(req.body);

  if (!safeUser.success) {
    return next(new AppError(safeUser.error.issues[0].message, 400));
  }

  const { name, email, password } = safeUser.data;
  const hashPassword = await hash(password, 12);

  const newUser = await prisma.user.create({
    data: {
      name,
      email,
      password: hashPassword,

      // Create default user settings
      userSettings: {
        create: {
          businessName: null,
          businessEmail: email,
          businessPhone: null,
          businessAddress: null,
          bankName: null,
          accountName: null,
          accountNumber: null,
        },
      },
    },
    select: safeUserSelect,
  });

  void activityLog(
    {
      userId: newUser.id,
      type: "USER_SIGNED_UP",
      description: "Created a Settled account",
    },
    prisma,
  ).catch(console.error);

  void new Email({
    email,
    subject: "Account Creation",
    name,
  })
    .sendWelcomeEmail()
    .catch(console.error);
  createSignIn(newUser, res, 201);
});

export const login = catchAsync(async (req, res, next) => {
  const user = await prisma.user.findUnique({
    where: { email: req.body.email },
    select: { id: true, password: true, name: true },
  });

  if (!user || !(await correctPassword(req.body.password, user.password))) {
    return next(new AppError("Incorrct email or password", 401));
  }

  const { password, ...logInUser } = user;

  createSignIn(logInUser, res, 200);
});

export const googleAuth = catchAsync(async (req, res, next) => {
  const code = req.body?.code;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret)
    return next(new AppError("Google sign-in is not configured", 503));
  if (req.get("X-Requested-With") !== "XMLHttpRequest") {
    return next(
      new AppError("Google sign-in request could not be verified", 403),
    );
  }
  if (typeof code !== "string" || !code) {
    return next(new AppError("Google authorization code is required", 400));
  }

  let payload;
  try {
    const googleClient = new OAuth2Client(
      clientId,
      clientSecret,
      getFrontendOrigin(),
    );
    const { tokens } = await googleClient.getToken({ code });
    if (!tokens.id_token) throw new Error("Google did not return an ID token");
    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch {
    return next(
      new AppError("Google authorization code is invalid or expired", 401),
    );
  }

  if (!payload?.sub || !payload.email || !payload.email_verified) {
    return next(new AppError("Google did not provide a verified email", 401));
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });
  if (existingUser && !existingUser.active) {
    return next(new AppError("This account is no longer active", 401));
  }
  if (existingUser?.googleId && existingUser.googleId !== payload.sub) {
    return next(
      new AppError("This email is linked to a different Google account", 409),
    );
  }

  const user = existingUser
    ? await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          googleId: payload.sub,
          ...(payload.picture && !existingUser.photo
            ? { photo: payload.picture }
            : {}),
        },
        select: safeUserSelect,
      })
    : await prisma.user.create({
        data: {
          name: payload.name?.trim() || payload.email.split("@")[0],
          email: payload.email,
          googleId: payload.sub,
          photo: payload.picture,
          password: await hash(crypto.randomBytes(32).toString("hex"), 12),
          userSettings: { create: { businessEmail: payload.email } },
        },
        select: safeUserSelect,
      });

  if (!existingUser) {
    void activityLog(
      {
        userId: user.id,
        type: "USER_SIGNED_UP",
        description: "Created a Settled account with Google",
      },
      prisma,
    ).catch(console.error);
    void new Email({
      email: user.email,
      subject: "Account Creation",
      name: user.name,
    })
      .sendWelcomeEmail()
      .catch(console.error);
  }

  createSignIn(user, res, existingUser ? 200 : 201);
});

export const logout = (req: Request, res: Response) => {
  res.cookie("jwt", "loggedOut", {
    httpOnly: true,
    expires: new Date(Date.now() + 10 * 1000),
  });

  res.status(200).json({ status: "success" });
};

export const protect = catchAsync(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(
      new AppError("You are not logged! Please login to get access", 401),
    );
  }

  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET!,
  ) as AuthTokenPayload;

  const currentLoginUser = await prisma.user.findUnique({
    where: { id: decoded.id },
  });

  if (!currentLoginUser) {
    return next(
      new AppError("The User belong to this token does no longer exist", 401),
    );
  }

  if (!currentLoginUser.active)
    return next(new AppError("This account is no longer active", 401));

  const changePasswordAfter = currentLoginUser.changePasswordAt
    ? Math.floor(currentLoginUser.changePasswordAt.getTime() / 1000)
    : null;

  if (changePasswordAfter && decoded.iat! < changePasswordAfter) {
    return next(
      new AppError("Password recently changed. Please log in again.", 401),
    );
  }

  req.user = currentLoginUser;

  next();
});

export const redirectTo = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          "You do not have permission to access this resources",
          403,
        ),
      );
    }
    next();
  };
};

export const forgetPassword = catchAsync(async (req, res, next) => {
  const currentUser = await prisma.user.findUnique({
    where: { email: req.body.email },
  });

  if (!currentUser) {
    return next(new AppError("There was no user with that email", 400));
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  const hashedResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const resetURL = getFrontendUrl(`/reset-password/${resetToken}`);
  const resetTokenExpireIn = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.user.update({
    where: { id: currentUser.id },
    data: {
      passwordResetToken: hashedResetToken,
      passwordResetTokenExpires: resetTokenExpireIn,
    },
  });

  try {
    await new Email({
      name: currentUser.name,
      email: req.body.email,
      subject: "Your password reset token (valid for 10min)",
    }).sendResetPasswordEmail({
      name: currentUser.name,
      resetURL,
      expiresIn: "10min",
    });

    res.status(200).json({
      status: "success",
      message: "Please check your inbox for link to reset your password",
    });
  } catch (err) {
    await prisma.user.update({
      where: { id: currentUser.id },
      data: { passwordResetToken: null, passwordResetTokenExpires: null },
    });

    return next(
      new AppError(
        "There was an error sending email,Please try again later!",
        500,
      ),
    );
  }
});

export const redirectToResetPasswordForm = catchAsync(
  async (req: Request<tokenType>, res) => {
    res.redirect(
      302,
      getFrontendUrl(`/reset-password/${encodeURIComponent(req.params.token)}`),
    );
  },
);

export const resetPassword = catchAsync(
  async (req: Request<tokenType>, res, next) => {
    const safeResetPasswordInput = resetPasswordSchema.safeParse(req.body);

    if (!safeResetPasswordInput.success) {
      return next(
        new AppError(safeResetPasswordInput.error.issues[0].message, 400),
      );
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: hashedToken,
        passwordResetTokenExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return next(new AppError("Token is invalid or expired", 400));
    }

    const hashpassword = await hash(safeResetPasswordInput.data.password, 12);

    const updatedUser = await prisma.$transaction(async (tx) => {
      const userToUpdate = await tx.user.update({
        where: { id: user.id },
        data: {
          password: hashpassword,
          passwordResetTokenExpires: null,
          passwordResetToken: null,
          changePasswordAt: new Date(),
        },
        select: safeUserSelect,
      });

      await activityLog(
        {
          userId: user.id,
          description: "Password Reset Successfully",
          type: "PASSWORD_RESET_COMPLETED",
        },
        tx,
      );

      return userToUpdate;
    });

    createSignIn(updatedUser, res, 200);
  },
);

export const updateMypassword = catchAsync(async (req, res, next) => {
  const safeUpdatePassword = updateMypasswordSchema.safeParse(req.body);

  if (!safeUpdatePassword.success) {
    return next(new AppError(safeUpdatePassword.error.issues[0].message, 400));
  }

  const user = await prisma.user.findFirst({
    where: { id: req.user.id },
    select: { password: true },
  });

  const { currentPassword, password } = safeUpdatePassword.data;

  if (!user || !(await correctPassword(currentPassword, user.password))) {
    return next(new AppError("Please provide correct password or email", 400));
  }

  const hashpassword = await hash(password, 12);

  const updateUser = await prisma.$transaction(async (tx) => {
    const userToUpdate = await tx.user.update({
      where: { id: req.user.id },
      data: {
        password: hashpassword,
      },
      select: safeUserSelect,
    });
    await activityLog(
      {
        userId: req.user.id,
        description: "Password Successfully Changed ",
        type: "PASSWORD_CHANGED",
      },
      tx,
    );

    return userToUpdate;
  });

  createSignIn(updateUser, res, 200);
});
