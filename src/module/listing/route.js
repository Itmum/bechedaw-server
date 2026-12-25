import express from "express";
import { verifySeller } from "../../middleware/verifySeller.js";
import { verifyToken } from "../../middleware/verifyToken.js";
import { createListing, getListingById, getListings } from "./controller.js";

const router = express.Router();

router.get("/", getListings);
router.get("/:id", getListingById);
router.post("/", verifyToken, verifySeller, createListing);

export default router;
