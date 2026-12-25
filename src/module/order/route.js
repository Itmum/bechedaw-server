import express from "express";
import { verifySeller } from "../../middleware/verifySeller.js";
import { verifyToken } from "../../middleware/verifyToken.js";
import { createOrder, getMyOrders, getMySales } from "./controller.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);
router.get("/my", verifyToken, getMyOrders);
router.get("/sales", verifyToken, verifySeller, getMySales);

export default router;
