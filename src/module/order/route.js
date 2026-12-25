import express from "express";
import { verifySeller } from "../../middleware/verifySeller.js";
import { verifyToken } from "../../middleware/verifyToken.js";
import { createOrder, getMyOrders, getMySales, updateOrderStatus } from "./controller.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);
router.get("/my", verifyToken, getMyOrders);
router.get("/sales", verifyToken, verifySeller, getMySales);
router.patch("/:id/status", verifyToken, updateOrderStatus);

export default router;
