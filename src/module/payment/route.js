import express from "express";
import { verifyToken } from "../../middleware/verifyToken.js";
import { checkPayment, createCheckout } from "./controller.js";

const router = express.Router();

router.post("/checkout", verifyToken, createCheckout);
router.post("/check", verifyToken, checkPayment);

export default router;
