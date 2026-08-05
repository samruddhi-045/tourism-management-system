import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import destinationRoutes from "./routes/destinationRoutes.js";
import packageRoutes from "./routes/packageRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config();

const app = express();

// Render (and most PaaS hosts) terminate TLS at a proxy and forward over
// plain HTTP, so without this, req.secure is always false and the login
// cookie never gets the Secure/SameSite=None attributes it needs to survive
// a cross-domain request from the deployed frontend.
app.set("trust proxy", 1);

// Middleware
app.use(express.json());
// Vite falls back to 5174, 5175, etc. when 5173 is already in use, so allow
// any localhost dev port rather than hardcoding one.
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://tourism-management-system-kappa.vercel.app"
  ],
  credentials: true,
}));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/auth", authRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/uploads", uploadRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Tourism Management System API is running");
});

// Connect to MongoDB, then start server only if DB connects
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected:", mongoose.connection.name);
    app.listen(process.env.PORT, () => {
      console.log(`🚀 Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
  });