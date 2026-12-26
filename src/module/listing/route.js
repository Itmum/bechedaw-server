import express from "express";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { verifySeller } from "../../middleware/verifySeller.js";
import { verifyToken } from "../../middleware/verifyToken.js";
import {
  createListing,
  deleteListing,
  getAllListings,
  getListingById,
  getListings,
  getMyListings,
  updateListing,
  updateListingStatus,
} from "./controller.js";

const router = express.Router();

router.get("/", getListings);
router.get("/admin", verifyToken, verifyAdmin, getAllListings); // must be above "/:id"
router.get("/my", verifyToken, verifySeller, getMyListings);
router.get("/:id", getListingById);
router.post("/", verifyToken, verifySeller, createListing);
router.patch("/:id/status", verifyToken, verifyAdmin, updateListingStatus);
router.patch("/:id", verifyToken, verifySeller, updateListing);
router.delete("/:id", verifyToken, verifySeller, deleteListing);

export default router;
