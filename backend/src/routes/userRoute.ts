import express from "express";
import {
  createUser,
  deleteMe,
  deleteUser,
  getAllUser,
  updateMe,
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

router.patch("/updateMe", protect, updateMe);
router.patch("/deleteMe", protect, deleteMe);
router
  .route("/")
  .get(protect, redirectTo("Admin"), getAllUser)
  .post(createUser);

router
  .route("/:id")
  .patch(updateUser)
  .delete(protect, redirectTo("Admin"), deleteUser);
