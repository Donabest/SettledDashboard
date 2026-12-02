import express from "express";
import * as dashboardController from "../Controller/dashboardController.ts";
import * as authController from "../Controller/authController.ts";

export const router = express.Router();

router.get(
  "/stat",
  authController.protect,
  dashboardController.getDashboardStats,
);
router.get(
  "/report",
  authController.protect,
  dashboardController.getDashboardReport,
);
