import express from "express";
import { verifyToken } from "../../middleware/verifyToken.js";
import { createCheckout } from "./controller.js";

const router = express.Router();

router.post("/checkout", verifyToken, createCheckout);

export default router;
