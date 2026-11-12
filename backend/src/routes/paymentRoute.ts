import express from "express";
import * as paymentController from "../Controller/paymentController.ts";
import * as authController from "../Controller/authController.ts";

export const router = express.Router();

router.post("/initialize/:invoiceId/pay", paymentController.initializePayment);
router.get(
  "/initialize/:invoiceId/pay",
  paymentController.initializePaymentLink,
);

router.use(authController.protect);
router.post("/:invoiceId/pay", paymentController.recordPayment);
router.get("/", paymentController.getAllPayment);
