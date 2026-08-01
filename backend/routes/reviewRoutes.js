import express from "express";
import {
  createReview,
  getAllReviews,
  getPackageReviews,
  deleteReview,
} from "../controllers/reviewController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public
router.get("/package/:packageId", getPackageReviews);

// Admin-only
router.get("/", protect, isAdmin, getAllReviews);

// Logged-in user
router.post("/", protect, createReview);
router.delete("/:id", protect, deleteReview);

export default router;