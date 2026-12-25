import express from "express";
import { verifyToken } from "../../middleware/verifyToken.js";
import { createOrder, getMyOrders } from "./controller.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);
router.get("/my", verifyToken, getMyOrders);

export default router;
