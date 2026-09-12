import express from "express";
import * as UserController from "../Controller/UserController.ts";
import * as authController from "../Controller/authController.ts";

export const router = express.Router();

router.post("/forgetPassword", authController.forgetPassword);
router.patch("/resetPassword/:token", authController.resetPassword);
router.patch(
  "/updateMyPassword",
  authController.protect,
  authController.updateMypassword,
);

router.post("/signUp", authController.signUp);
router.post("/login", authController.login);
router.get("/logout", authController.logout);

router.get("/me", authController.protect, UserController.getMe);
router.patch("/updateMe", authController.protect, UserController.updateMe);
router.patch("/deleteMe", authController.protect, UserController.deleteMe);

router
  .route("/")
  .get(
    authController.protect,
    authController.redirectTo("Admin"),
    UserController.getAllUser,
  );

router
  .route("/:id")
  // .patch(UserController.updateUser)
  .delete(
    authController.protect,
    authController.redirectTo("Admin"),
    UserController.deleteUser,
  );
