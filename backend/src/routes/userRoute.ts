import express from "express";
import {
  createUser,
  deleteUser,
  getAllUser,
  updateUser,
} from "../Controller/UserController.ts";

export const router = express.Router();

router.route("/").get(getAllUser).post(createUser);
router.route("/:id").get(createUser).patch(updateUser).delete(deleteUser);
