import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { router as invoiceRouter } from "./routes/invoiceRoute.ts";
import { router as userRouter } from "./routes/userRoute.ts";
import AppError from "../utils/appError.ts";
import { globalErrorHandler } from "./Controller/globalErrorHandler.ts";

export const app: Express = express();

// Express Middleware
app.use(express.json());

// route
app.use("/api/v1/invoices", invoiceRouter);
app.use("/api/v1/user", userRouter);

app.all("/{*path}", (req: Request, res: Response, next: NextFunction) => {
  next(
    new AppError(
      `Can't find request field ${req.originalUrl} on the server`,
      404,
    ),
  );
});

// Global Error Handling
app.use(globalErrorHandler);
