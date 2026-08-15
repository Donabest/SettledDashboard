import { prisma } from "../lib/client.ts";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { hash } from "bcrypt-ts";
import { signUpUserSchema } from "../lib/zodSchema.ts";
import { correctPassword } from "../lib/passwordCompare.ts";
import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.ts";
import AppError from "../utils/appError.ts";
import { safeUserSelect } from "../helper/userSelect.ts";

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
  res.status(statusCode).json({
    token,
    status: "Success",
    user: user,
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
    },
    select: safeUserSelect,
  });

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
