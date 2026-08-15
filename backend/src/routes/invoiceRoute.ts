import express from "express";
import { protect, redirectTo } from "../Controller/authController.ts";
import {
  createInvoice,
  deleteInvoice,
  getAllInvoice,
  getAllMyInvoice,
  getInvoice,
  getMonthlyPlan,
  invoicePaidStats,
  updateInvoice,
} from "../Controller/invoiceController.ts";

export const router = express.Router();

router.get("/admin", protect, redirectTo("Admin"), getAllInvoice);
router.route("/invoiceStats").get(protect, invoicePaidStats);
router.route("/invoiceMonthlyPlan").get(protect, getMonthlyPlan);

router.route("/").get(protect, getAllMyInvoice).post(protect, createInvoice);
router
  .route("/:id")
  .get(protect, getInvoice)
  .patch(protect, updateInvoice)
  .delete(protect, deleteInvoice);
