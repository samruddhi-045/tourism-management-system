import express from "express";
import {
  createPackage,
  getAllPackages,
  getPackageById,
  updatePackage,
  deletePackage,
} from "../controllers/packageController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllPackages);
router.get("/:id", getPackageById);

// Admin-only routes
router.post("/", protect, isAdmin, createPackage);
router.put("/:id", protect, isAdmin, updatePackage);
router.delete("/:id", protect, isAdmin, deletePackage);

export default router;