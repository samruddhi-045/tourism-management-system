import mongoose from "mongoose";

const slotSchema = new mongoose.Schema({
  package: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Package",
    required: true,
  },
  // Always stored as UTC midnight so "same day" = same value
  date: {
    type: Date,
    required: true,
  },
  bookedSeats: {
    type: Number,
    default: 0,
    min: 0,
  },
}, { timestamps: true });

// One slot per package per date
slotSchema.index({ package: 1, date: 1 }, { unique: true });

const Slot = mongoose.model("Slot", slotSchema);

export default Slot;