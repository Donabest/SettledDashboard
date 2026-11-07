import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { router as invoiceRouter } from "./routes/invoiceRoute.ts";
import { router as userRouter } from "./routes/userRoute.ts";
import { router as clientRouter } from "./routes/clientRoute.ts";
import { router as settingRouter } from "./routes/settingRoute.ts";
import { router as paymentRouter } from "./routes/paymentRoute.ts";
import { router as dashboardRouter } from "./routes/dashboardRoute.ts";
import { router as activityRouter } from "./routes/activityRoute.ts";
import { router as notificationRouter } from "./routes/notificationRoutes.ts";
import { globalErrorHandler } from "./Controller/globalErrorHandler.ts";
import * as paymentController from "./Controller/paymentController.ts";

import AppError from "./utils/appError.ts";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

export const app: Express = express();

// GLOBAL MIDDLEWARE
// security HTTP headers
app.use(helmet());

app.set("trust proxy", 1);

const limiter = rateLimit({
  max: 1000,
  windowMs: 60 * 60 * 1000,
  message: "Too many request from this Ip please try again later",
  skipSuccessfulRequests: true, // only failed attempts count
});

//limit request from same ip
app.use("/api", limiter);

app.post(
  "/api/v1/payments/paystack",
  express.raw({ type: "application/json" }),
  paymentController.handlePaystackWebhook,
);

// Express Middleware
app.use(express.json({ limit: "10kb" }));

// route
app.use("/api/v1/invoices", invoiceRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/clients", clientRouter);
app.use("/api/v1/settings", settingRouter);
app.use("/api/v1/payments", paymentRouter);
app.use("/api/v1/dashboard", dashboardRouter);
app.use("/api/v1/activity", activityRouter);
app.use("/api/v1/notifications", notificationRouter);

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
