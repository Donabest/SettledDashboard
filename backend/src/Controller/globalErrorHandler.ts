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
    if (err instanceof multer.MulterError) {
      return new AppError(`Multer configuration error: ${err.message}`, 400);
    }
    sendErrorProd(error, res);
  }
};
