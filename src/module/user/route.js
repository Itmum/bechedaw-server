import express from "express";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { verifyToken } from "../../middleware/verifyToken.js";
import { blockUser, getAllUsers, getMe, updateSellerStatus } from "./controller.js";

const router = express.Router();

router.get("/me", verifyToken, getMe);
router.get("/", verifyToken, verifyAdmin, getAllUsers);
router.patch("/:id/seller-status", verifyToken, verifyAdmin, updateSellerStatus);
router.patch("/:id/block", verifyToken, verifyAdmin, blockUser);

export default router;
