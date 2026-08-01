import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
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
  numberOfPeople: {
    type: Number,
    required: [true, "Number of people is required"],
    min: [1, "At least 1 person is required"],
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  travelDate: {
    type: Date,
    required: [true, "Travel date is required"],
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled"],
    default: "pending",
  },
}, { timestamps: true });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;