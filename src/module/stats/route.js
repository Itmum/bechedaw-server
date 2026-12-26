import express from "express";
import { verifyAdmin } from "../../middleware/verifyAdmin.js";
import { verifyToken } from "../../middleware/verifyToken.js";
import { getAdminStats } from "./controller.js";

const router = express.Router();

router.get("/admin", verifyToken, verifyAdmin, getAdminStats);

export default router;
