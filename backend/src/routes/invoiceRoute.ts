import express from "express";
import {
  deleteInvoice,
  getAllInvoice,
  getInvoice,
  updateInvoice,
} from "../Controller/invoiceController.ts";

export const router = express.Router();

router.route("/").get(getAllInvoice);
router.route("/:id").get(getInvoice).post(updateInvoice).delete(deleteInvoice);
