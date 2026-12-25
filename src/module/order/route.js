import express from "express";
import { verifyToken } from "../../middleware/verifyToken.js";
import { createOrder } from "./controller.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);

export default router;
