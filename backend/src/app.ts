import express, { type Express, type Request, type Response } from "express";
import { router as invoiceRouter } from "./routes/invoiceRoute.ts";

export const app: Express = express();

// Express Middleware
app.use(express.json());

// route
app.use("/api/v1/invoices", invoiceRouter);
