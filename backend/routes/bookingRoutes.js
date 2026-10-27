import express from "express";
import {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
    cancelBooking,
  getAvailability,
} from "../controllers/bookingController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route (no login needed to see seats left)
router.get("/availability", getAvailability);

// Logged-in user routes
router.post("/", protect, createBooking);
router.get("/my-bookings", protect, getMyBookings);
router.put("/:id/cancel", protect, cancelBooking);

// Admin-only routes
router.get("/", protect, isAdmin, getAllBookings);
router.put("/:id/status", protect, isAdmin, updateBookingStatus);

export default router;