import express from "express";
import * as authController from "../Controller/authController.ts";
import * as activityController from "../Controller/activityController.ts";

export const router = express.Router();

router.get(
  "/",
  authController.protect,
  activityController.getAllInvoiceActivity,
);
