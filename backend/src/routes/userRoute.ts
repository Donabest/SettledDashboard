import express from "express";
import * as UserController from "../Controller/UserController.ts";
import * as authController from "../Controller/authController.ts";
import rateLimit from "express-rate-limit";

export const router = express.Router();

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    status: "fail",
    message: "Too many login attempts. Try again in 15 minutes",
  },
});

router.post("/forgetPassword", authController.forgetPassword);
router.get("/resetPassword/:token", authController.redirectToResetPasswordForm);
router.patch("/resetPassword/:token", authController.resetPassword);

router.patch(
  "/updateMyPassword",
  authController.protect,
  authController.updateMypassword,
);

router.post("/signUp", authController.signUp);
router.post("/login", loginLimiter, authController.login);
router.post("/google", loginLimiter, authController.googleAuth);
router.post("/logout", authController.logout);

router.get("/me", authController.protect, UserController.getMe);
router.patch("/updateMe", authController.protect, UserController.updateMe);
router.patch("/deleteMe", authController.protect, UserController.deleteMe);
router.delete("/me", authController.protect, UserController.deleteMyAccount);

router.use(authController.protect, authController.redirectTo("Admin"));

router.route("/").get(UserController.getAllUser);
router.route("/:id").delete(UserController.deleteUser);
