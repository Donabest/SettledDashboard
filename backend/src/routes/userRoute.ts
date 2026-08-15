import express from "express";
import {
  createUser,
  deleteUser,
  getAllUser,
  updadeMe,
  updateUser,
} from "../Controller/UserController.ts";
import {
  login,
  protect,
  redirectTo,
  signUp,
} from "../Controller/authController.ts";

export const router = express.Router();

router.post("/signUp", signUp);
router.post("/login", login);

router.patch("/upateME", updadeMe);
router
  .route("/")
  .get(protect, redirectTo("Admin"), getAllUser)
  .post(createUser);

router
  .route("/:id")
  .get(createUser)
  .patch(updateUser)
  .delete(protect, redirectTo("Admin"), deleteUser);
