import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import Destination from "./models/Destination.js";
import Package from "./models/Package.js";

dotenv.config();

const ADMIN_EMAIL = "admin@wanderly.example";
const ADMIN_PASSWORD = "admin123";

const DESTINATIONS = [
  {
    name: "Santorini",
    location: "Cyclades, Greece",
    category: "beach",
    description:
      "Whitewashed cliffside villages overlooking the deep blue Aegean Sea, famous for their sunsets.",
  },
  {
    name: "Swiss Alps",
    location: "Interlaken, Switzerland",
    category: "mountain",
    description: "Snow-capped peaks, alpine lakes, and scenic train rides through the Bernese Oberland.",
  },
  {
    name: "Machu Picchu",
    location: "Cusco Region, Peru",
    category: "historical",
    description: "The iconic 15th-century Inca citadel set high in the Andes mountains.",
  },
  {
    name: "Serengeti National Park",
    location: "Serengeti, Tanzania",
    category: "wildlife",
    description: "Endless plains and the great wildebeest migration, home to Africa's Big Five.",
  },
  {
    name: "Kyoto",
    location: "Kyoto, Japan",
    category: "city",
    description: "Historic temples, bamboo groves, and traditional tea houses in Japan's former capital.",
  },
  {
    name: "Queenstown",
    location: "South Island, New Zealand",
    category: "adventure",
    description: "The adventure capital of the world — bungee jumping, jet boating, and epic hikes.",
  },
];

const PACKAGE_DEFS = [
  { destination: "Santorini", title: "Santorini Sunset Escape", price: 1299, duration: 5, maxGroupSize: 12 },
  { destination: "Swiss Alps", title: "Alpine Peaks Adventure", price: 1899, duration: 7, maxGroupSize: 10 },
  { destination: "Machu Picchu", title: "Inca Trail Explorer", price: 1599, duration: 6, maxGroupSize: 14 },
  { destination: "Serengeti National Park", title: "Great Migration Safari", price: 2499, duration: 8, maxGroupSize: 8 },
  { destination: "Kyoto", title: "Kyoto Culture & Temples", price: 1399, duration: 6, maxGroupSize: 16 },
  { destination: "Queenstown", title: "Queenstown Thrill Seeker", price: 1799, duration: 5, maxGroupSize: 10 },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB:", mongoose.connection.name);

  let admin = await User.findOne({ email: ADMIN_EMAIL });
  if (!admin) {
    admin = await User.create({
      name: "Wanderly Admin",
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: "admin",
    });
    console.log(`Created admin user: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  } else {
    console.log(`Admin user already exists: ${ADMIN_EMAIL}`);
  }

  const destinationByName = {};
  for (const dest of DESTINATIONS) {
    let doc = await Destination.findOne({ name: dest.name });
    if (!doc) {
      doc = await Destination.create({ ...dest, createdBy: admin._id });
      console.log(`Created destination: ${dest.name}`);
    }
    destinationByName[dest.name] = doc;
  }

  for (const pkg of PACKAGE_DEFS) {
    const existing = await Package.findOne({ title: pkg.title });
    if (existing) continue;
    const destination = destinationByName[pkg.destination];
    await Package.create({
      title: pkg.title,
      description: `An unforgettable ${pkg.duration}-day trip to ${destination.name}, ${destination.location}.`,
      destination: destination._id,
      price: pkg.price,
      duration: pkg.duration,
      maxGroupSize: pkg.maxGroupSize,
      createdBy: admin._id,
    });
    console.log(`Created package: ${pkg.title}`);
  }

  console.log("Seed complete.");
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
