import Destination from "../models/Destination.js";

export const createDestination = async (req, res) => {
  try {
    const { name, description, location, imageUrl, category } = req.body;

    const destination = await Destination.create({
      name,
      description,
      location,
      imageUrl,
      category,
      createdBy: req.user._id, // set from the logged-in admin, not from req.body
    });

    res.status(201).json({ message: "Destination created", destination });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getAllDestinations = async (req, res) => {
  try {
    const destinations = await Destination.find().sort({ createdAt: -1 });
    res.status(200).json({ count: destinations.length, destinations });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getDestinationById = async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).json({ message: "Destination not found" });
    }
    res.status(200).json({ destination });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const updateDestination = async (req, res) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!destination) {
      return res.status(404).json({ message: "Destination not found" });
    }
    res.status(200).json({ message: "Destination updated", destination });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const deleteDestination = async (req, res) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (!destination) {
      return res.status(404).json({ message: "Destination not found" });
    }
    res.status(200).json({ message: "Destination deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};