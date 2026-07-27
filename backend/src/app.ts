import express, { type Express } from "express";
import { router as invoiceRouter } from "./routes/invoiceRoute.ts";
import { router as userRouter } from "./routes/userRoute.ts";

export const app: Express = express();

// Express Middleware
app.use(express.json());

// route
app.use("/api/v1/invoices", invoiceRouter);
app.use("/api/v1/user", userRouter);
