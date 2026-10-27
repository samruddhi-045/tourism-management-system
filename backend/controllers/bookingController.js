import Booking from "../models/Booking.js";
import Package from "../models/Package.js";
import Slot from "../models/Slot.js";

// Give a booking's seats back to its package + date slot
const releaseSeats = async (booking) => {
  const date = new Date(booking.travelDate);
  date.setUTCHours(0, 0, 0, 0);

  await Slot.updateOne(
    {
      package: booking.package,
      date,
      bookedSeats: { $gte: booking.numberOfPeople }, // never go below 0
    },
    { $inc: { bookedSeats: -booking.numberOfPeople } }
  );
};

export const createBooking = async (req, res) => {
  try {
    const { packageId, numberOfPeople, travelDate } = req.body;

    const pkg = await Package.findById(packageId);
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }

       const seats = Number(numberOfPeople);
    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({ message: "Invalid number of people" });
    }

    if (seats > pkg.maxGroupSize) {
      return res.status(400).json({
        message: `Number of people exceeds max group size of ${pkg.maxGroupSize}`,
      });
    }

    // Normalise to UTC midnight so same-day bookings share one slot
    const date = new Date(travelDate);
    if (isNaN(date.getTime())) {
      return res.status(400).json({ message: "Invalid travel date" });
    }
    date.setUTCHours(0, 0, 0, 0);

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (date < today) {
      return res.status(400).json({ message: "Travel date must be in the future" });
    }

    // 1) Make sure a slot doc exists for this package + date
    try {
      await Slot.updateOne(
        { package: packageId, date },
        { $setOnInsert: { bookedSeats: 0 } },
        { upsert: true }
      );
    } catch (e) {
      // Two requests upserting at once -> duplicate key; slot exists, safe to ignore
      if (e.code !== 11000) throw e;
    }

    // 2) Atomically reserve seats ONLY if enough are left
    const slot = await Slot.findOneAndUpdate(
      {
        package: packageId,
        date,
        bookedSeats: { $lte: pkg.maxGroupSize - seats },
      },
      { $inc: { bookedSeats: seats } },
      { new: true }
    );

    if (!slot) {
      return res.status(409).json({
        message: "Not enough seats available for the selected date",
      });
    }

    const totalPrice = pkg.price * seats;

    // 3) Create the booking; release the seats if this fails
    let booking;
    try {
      booking = await Booking.create({
        user: req.user._id,
        package: packageId,
        numberOfPeople: seats,
        totalPrice,
        travelDate: date,
      });
    } catch (e) {
      await Slot.updateOne({ _id: slot._id }, { $inc: { bookedSeats: -seats } });
      throw e;
    }

    res.status(201).json({ message: "Booking created", booking });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("package", "title price duration imageUrl")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("package", "title price")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const wasCancelled = booking.status === "cancelled";

    // A cancelled booking has given its seats back, so it can't be revived
    if (wasCancelled && status !== "cancelled") {
      return res.status(400).json({
        message: "Cancelled bookings can't be reactivated. Create a new booking instead.",
      });
    }

    booking.status = status;
    await booking.save(); // runs enum validation

    // Release seats only on the transition into "cancelled"
    if (!wasCancelled && status === "cancelled") {
      await releaseSeats(booking);
    }

    res.status(200).json({ message: "Booking status updated", booking });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Public: how many seats are left for a package on a given date
export const getAvailability = async (req, res) => {
  try {
    const { package: packageId, date: dateStr } = req.query;

    if (!packageId || !dateStr) {
      return res.status(400).json({ message: "package and date are required" });
    }

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return res.status(400).json({ message: "Invalid date" });
    }
    date.setUTCHours(0, 0, 0, 0);

    const pkg = await Package.findById(packageId).select("maxGroupSize");
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }

    // No slot doc yet = nobody has booked that date
    const slot = await Slot.findOne({ package: packageId, date });
    const bookedSeats = slot ? slot.bookedSeats : 0;

    res.status(200).json({
      date,
      maxSeats: pkg.maxGroupSize,
      bookedSeats,
      seatsLeft: Math.max(pkg.maxGroupSize - bookedSeats, 0),
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid package id" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Only the booking's owner can cancel it
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to cancel this booking" });
    }

    // Stops double-cancel from releasing the same seats twice
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    await booking.save();
    await releaseSeats(booking);

    res.status(200).json({ message: "Booking cancelled", booking });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};