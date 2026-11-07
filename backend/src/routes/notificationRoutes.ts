import express from "express";
import * as notificationController from "../Controller/notificationController.ts";
import * as authController from "../Controller/authController.ts";
export const router = express.Router();

router.use(authController.protect);

router.get("/", notificationController.getAllInvoiceNotications);
router.get("/unread", notificationController.getUnreadInvoiceNotification);
router.patch("/readAll", notificationController.markAllNotificationAsRead);
router
  .route("/:id")
  .patch(notificationController.markNotificationAsRead)
  .delete(notificationController.deleteNotification);
