import express from "express";
import { getListingById, getListings } from "./controller.js";

const router = express.Router();

router.get("/", getListings);
router.get("/:id", getListingById);

export default router;
