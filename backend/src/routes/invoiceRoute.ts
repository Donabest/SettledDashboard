import express from "express";
import * as authController from "../Controller/authController.ts";
import * as invoiceController from "../Controller/invoiceController.ts";
import * as invoicePdfController from "../Controller/invoicePdfController.ts";

export const router = express.Router();

router.get("/public/:slug", invoiceController.getViewInvoice);

router.use(authController.protect);

router.get("/payment-options", invoiceController.getPaymentOptions);

router.get(
  "/all",
  authController.redirectTo("Admin"),
  invoiceController.getAllInvoice,
);

router
  .route("/")
  .get(invoiceController.getAllMyInvoice)
  .post(invoiceController.createInvoice);

router.get("/:invoiceId/pdf", invoicePdfController.downloadInvoicePdf);

router.post("/:id/send", invoiceController.sendInvoiceEmailToClient);

router
  .route("/:id")
  .get(invoiceController.getInvoice)
  .patch(invoiceController.updateInvoice)
  .delete(invoiceController.deleteInvoice);
