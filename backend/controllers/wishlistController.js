import Wishlist from "../models/Wishlist.js";

export const addToWishlist = async (req, res) => {
  try {
    const { packageId } = req.body;

    const wishlistItem = await Wishlist.create({
      user: req.user._id,
      package: packageId,
    });

    res.status(201).json({ message: "Added to wishlist", wishlistItem });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Package already in wishlist" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getMyWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ user: req.user._id })
      .populate("package", "title price duration imageUrl")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: wishlist.length, wishlist });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const wishlistItem = await Wishlist.findById(req.params.id);

    if (!wishlistItem) {
      return res.status(404).json({ message: "Wishlist item not found" });
    }

    if (wishlistItem.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to remove this item" });
    }

    await wishlistItem.deleteOne();

    res.status(200).json({ message: "Removed from wishlist" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};