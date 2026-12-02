import express from "express";
import * as settingController from "../Controller/settingController.ts";
import * as authController from "../Controller/authController.ts";

export const router = express.Router();

router.use(authController.protect);

router
  .route("/")
  .get(settingController.getUserSetting)
  .patch(settingController.updateUserSetting);

router
  .route("/uploadlogo")
  .patch(
    settingController.upload.single("image"),
    settingController.uploadBusinessLogo,
  );

router.patch(
  "/uploadProfilePhoto",
  settingController.uploadProfile.single("image"),
  settingController.uploadProfilePhoto,
);

router.get("/image/:kind", settingController.getSettingImage);
