import Review from "../models/Review.js";

export const createReview = async (req, res) => {
  try {
    const { packageId, rating, comment } = req.body;

    const review = await Review.create({
      user: req.user._id,
      package: packageId,
      rating,
      comment,
    });

    res.status(201).json({ message: "Review added", review });
  } catch (err) {
    // Duplicate key error = user already reviewed this package
    if (err.code === 11000) {
      return res.status(400).json({ message: "You already reviewed this package" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("package", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: reviews.length, reviews });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getPackageReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ package: req.params.packageId })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: reviews.length, reviews });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this review" });
    }

    await review.deleteOne();

    res.status(200).json({ message: "Review deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};