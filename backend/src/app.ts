import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";

import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import cookieParser from "cookie-parser";
import cors, { type CorsOptions } from "cors";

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
import { prisma } from "./lib/client.ts";
import { redirectToResetPasswordForm } from "./Controller/authController.ts";
import { getFrontendOrigin } from "./utils/frontendUrl.ts";

export const app: Express = express();

const allowedOrigin = [
  "http://localhost:2000",
  "http://localhost:3000",
  getFrontendOrigin(),
].filter((origin): origin is string => Boolean(origin));

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigin.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Blocked by CORS Policy"));
  },
  methods: ["POST", "PATCH", "GET", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  optionsSuccessStatus: 200,
  credentials: true,
};
// security HTTP headers
app.use(helmet());
app.use(cors(corsOptions));

if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

// health endpoint
app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false });
  }
});

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { status: "fail", message: "Too many requests. Please slow down" },
});

//limit request from same ip
app.use("/api", limiter);

app.post(
  "/api/v1/payments/paystack",
  express.raw({ type: "application/json" }),
  paymentController.handlePaystackWebhook,
);

// Keep previously emailed reset links working; old emails used /api/v1/user.
app.get("/api/v1/user/resetPassword/:token", redirectToResetPasswordForm);

// Express Middleware
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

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
