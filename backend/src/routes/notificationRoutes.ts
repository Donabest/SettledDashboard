import express from "express";
import * as notificationController from "../Controller/notificationController.ts";
import * as authController from "../Controller/authController.ts";
export const router = express.Router();

router.use(authController.protect);

router.route("/").get(notificationController.getAllInvoiceNotications);
