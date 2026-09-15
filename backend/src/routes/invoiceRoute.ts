import express from "express";
import * as authController from "../Controller/authController.ts";
import * as invoiceController from "../Controller/invoiceController.ts";

export const router = express.Router();

router.get("/public/:slug", invoiceController.getViewInvoice);

router.use(authController.protect);

router.get(
  "/all",
  authController.redirectTo("Admin"),
  invoiceController.getAllInvoice,
);
router.route("/invoiceStats").get(invoiceController.invoicePaidStats);
router.route("/invoiceMonthlyPlan").get(invoiceController.getMonthlyPlan);

router
  .route("/")
  .get(invoiceController.getAllMyInvoice)
  .post(invoiceController.createInvoice);
router
  .route("/:id")
  .get(invoiceController.getInvoice)
  .patch(invoiceController.updateInvoice)
  .delete(invoiceController.deleteInvoice);
