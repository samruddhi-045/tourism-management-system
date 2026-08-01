import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Destination name is required"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Description is required"],
  },
  location: {
    type: String,
    required: [true, "Location is required"],
    trim: true,
  },
  imageUrl: {
    type: String,
    default: "",
  },
  category: {
    type: String,
    enum: ["beach", "mountain", "historical", "adventure", "wildlife", "city"],
    required: [true, "Category is required"],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
}, { timestamps: true });

const Destination = mongoose.model("Destination", destinationSchema);

export default Destination;