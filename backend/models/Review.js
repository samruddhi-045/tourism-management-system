import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  package: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Package",
    required: true,
  },
  rating: {
    type: Number,
    required: [true, "Rating is required"],
    min: [1, "Rating must be at least 1"],
    max: [5, "Rating cannot exceed 5"],
  },
  comment: {
    type: String,
    required: [true, "Comment is required"],
    trim: true,
  },
}, { timestamps: true });

// Prevent the same user from reviewing the same package more than once
reviewSchema.index({ user: 1, package: 1 }, { unique: true });

const Review = mongoose.model("Review", reviewSchema);

export default Review;