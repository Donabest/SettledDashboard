import type { ErrorRequestHandler, Response } from "express";
import { Prisma } from "../../generated/prisma/client.ts";
import type { customHttpError } from "../lib/type.ts";
import AppError from "../utils/appError.ts";
import multer from "multer";

interface prismDuplicateError {
  driverAdapterError?: {
    cause: {
      constraint: {
        fields: string[];
      };
    };
  };
}

function isDbUnavailable(err: any) {
  return (
    err instanceof Prisma.PrismaClientInitializationError ||
    ["P1001", "P1002", "P1008", "P1017", "P2024"].includes(err?.code) ||
    ["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND"].includes(err?.code)
  );
}

function handleDuplicateDb(err: Prisma.PrismaClientKnownRequestError) {
  const duplicateErrorCause = err.meta as prismDuplicateError;
  const field =
    duplicateErrorCause?.driverAdapterError?.cause.constraint.fields.join(
      ",",
    ) ?? "Field";

  return new AppError(
    `${field} already exists. Please choose another value`,
    400,
  );
}

function sendErrorDev(err: customHttpError, res: Response) {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
}

function sendErrorProd(err: customHttpError, res: Response) {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    console.error(err);
    res.status(500).json({
      status: "error",
      message: "Something went wrong!",
    });
  }
}

export const globalErrorHandler: ErrorRequestHandler = (
  err,
  req,
  res,
  next,
) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === "production") {
    let error = err;
    if (error.code === "P2002") {
      error = handleDuplicateDb(error);
    }
    if (error instanceof multer.MulterError) {
      return new AppError(`Multer configuration error: ${error.message}`, 400);
    }
    if (error?.name === "JsonWebTokenError") {
      return new AppError("Invalid token. Please log in again", 401);
    }
    if (error?.name === "TokenExpiredError") {
      return new AppError("Your session has expired. Please log in again", 401);
    }
    if (error?.type === "entity.parse.failed") {
      return new AppError("Invalid JSON body", 400);
    }

    if (isDbUnavailable(error)) {
      return res.status(503).set("Retry-After", "5").json({
        message: "We're starting up. Please try again in a few seconds.",
      });
    }

    sendErrorProd(error, res);
  }
};
