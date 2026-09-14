import express from "express";
import * as settingController from "../Controller/settingController.ts";
import * as authController from "../Controller/authController.ts";

export const router = express.Router();

router.route("/").get(authController.protect, settingController.getUserSetting);
