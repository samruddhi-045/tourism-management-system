import express from "express";
import {
  createDestination,
  getAllDestinations,
  getDestinationById,
  updateDestination,
  deleteDestination,
} from "../controllers/destinationController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllDestinations);
router.get("/:id", getDestinationById);

// Admin-only routes
router.post("/", protect, isAdmin, createDestination);
router.put("/:id", protect, isAdmin, updateDestination);
router.delete("/:id", protect, isAdmin, deleteDestination);

export default router;