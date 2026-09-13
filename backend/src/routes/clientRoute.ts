import express from "express";
import * as clientController from "../Controller/clientController.ts";
import * as authController from "../Controller/authController.ts";

export const router = express.Router();

router
  .route("/")
  .get(authController.protect, clientController.getAllMyClient)
  .post(authController.protect, clientController.createClient);

router
  .route("/admin")
  .get(
    authController.protect,
    authController.redirectTo("Admin"),
    clientController.getAllClient,
  );

router
  .route("/:id")
  .get(authController.protect, clientController.getClient)
  .patch(authController.protect, clientController.updateClient)
  .delete(authController.protect, clientController.deleteClient);
