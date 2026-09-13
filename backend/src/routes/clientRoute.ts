import express from "express";
import * as clientController from "../Controller/clientController.ts";
import * as authController from "../Controller/authController.ts";

export const router = express.Router();

router.route("/").post(authController.protect, clientController.createClient);
