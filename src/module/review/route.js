import express from "express";
import { verifyToken } from "../../middleware/verifyToken.js";
import { createReview, getSellerReviews } from "./controller.js";

const router = express.Router();

router.post("/", verifyToken, createReview);
router.get("/seller/:sellerId", getSellerReviews);

export default router;
