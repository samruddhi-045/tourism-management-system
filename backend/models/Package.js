import mongoose from "mongoose";

const packageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Package title is required"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Description is required"],
  },
  destination: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Destination",
    required: true,
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"],
  },
  duration: {
    type: Number,
    required: [true, "Duration (in days) is required"],
    min: [1, "Duration must be at least 1 day"],
  },
  maxGroupSize: {
    type: Number,
    required: [true, "Max group size is required"],
    min: [1, "Group size must be at least 1"],
  },
  imageUrl: {
    type: String,
    default: "",
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
}, { timestamps: true });

const Package = mongoose.model("Package", packageSchema);

export default Package;