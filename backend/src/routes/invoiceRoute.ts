import express from "express";
import {
  createInvoice,
  deleteInvoice,
  getAllInvoice,
  getInvoice,
  getMonthlyPlan,
  invoicePaidStats,
  updateInvoice,
} from "../Controller/invoiceController.ts";

export const router = express.Router();

router.route("/invoiceStats").get(invoicePaidStats);
router.route("/invoiceMonthlyPlan").get(getMonthlyPlan);

router.route("/").get(getAllInvoice).post(createInvoice);
router.route("/:id").get(getInvoice).patch(updateInvoice).delete(deleteInvoice);
