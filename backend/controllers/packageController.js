import Package from "../models/Package.js";

export const createPackage = async (req, res) => {
  try {
    const { title, description, destination, price, duration, maxGroupSize, imageUrl } = req.body;

    const newPackage = await Package.create({
      title,
      description,
      destination,
      price,
      duration,
      maxGroupSize,
      imageUrl,
      createdBy: req.user._id,
    });

    res.status(201).json({ message: "Package created", package: newPackage });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getAllPackages = async (req, res) => {
  try {
    const packages = await Package.find()
      .populate("destination", "name location category")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: packages.length, packages });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getPackageById = async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id).populate("destination", "name location category");
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }
    res.status(200).json({ package: pkg });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const updatePackage = async (req, res) => {
  try {
    const pkg = await Package.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }
    res.status(200).json({ message: "Package updated", package: pkg });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const deletePackage = async (req, res) => {
  try {
    const pkg = await Package.findByIdAndDelete(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }
    res.status(200).json({ message: "Package deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};