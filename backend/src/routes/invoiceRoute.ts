import express from "express";
import { protect, redirectTo } from "../Controller/authController.ts";
import * as invoiceController from "../Controller/invoiceController.ts";

export const router = express.Router();

router.get(
  "/admin",
  protect,
  redirectTo("Admin"),
  invoiceController.getAllInvoice,
);
router.route("/invoiceStats").get(protect, invoiceController.invoicePaidStats);
router
  .route("/invoiceMonthlyPlan")
  .get(protect, invoiceController.getMonthlyPlan);

router
  .route("/")
  .get(protect, invoiceController.getAllMyInvoice)
  .post(protect, invoiceController.createInvoice);
router
  .route("/:id")
  .get(protect, invoiceController.getInvoice)
  .patch(protect, invoiceController.updateInvoice)
  .delete(protect, invoiceController.deleteInvoice);
