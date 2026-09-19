import express from "express";
import * as paymentController from "../Controller/paymentController.ts";

export const router = express.Router();

router.post("/initialize/:invoiceId", paymentController.initializePayment);
router.post(
  "/initialize/:invoiceId/:scheduleId",
  paymentController.initializePayment,
);
