import express from "express";
import { uploadImage } from "../controllers/uploadController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin-only: package/destination image uploads
router.post("/image", protect, isAdmin, uploadImage);

export default router;
