import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import { District } from "./src/models/District.js";

dotenv.config();

const seedDistricts = async () => {
  console.log("=== Seeding Initial Civic Tracker Districts ===");

  await connectDB();

  const sampleDistricts = [
    {
      name: "Mumbai City",
      state: "Maharashtra",
      code: "MH-MUMBAI-CITY",
      geometry: {
        type: "Polygon",
        coordinates: [[[72.8, 18.9], [72.85, 18.9], [72.85, 18.95], [72.8, 18.95], [72.8, 18.9]]]
      }
    },
    {
      name: "Central Delhi",
      state: "Delhi",
      code: "DL-CENTRAL",
      geometry: {
        type: "Polygon",
        coordinates: [[[77.1, 28.6], [77.3, 28.6], [77.3, 28.7], [77.1, 28.7], [77.1, 28.6]]]
      }
    },
    {
      name: "South Delhi",
      state: "Delhi",
      code: "DL-SOUTH",
      geometry: {
        type: "Polygon",
        coordinates: [[[77.15, 28.5], [77.25, 28.5], [77.25, 28.58], [77.15, 28.58], [77.15, 28.5]]]
      }
    }
  ];

  for (const item of sampleDistricts) {
    const existing = await District.findOne({ code: item.code });
    if (!existing) {
      await District.create(item);
      console.log(`[SEED] Created district: ${item.name} (${item.code})`);
    } else {
      console.log(`[SEED] District already exists: ${item.name} (${item.code})`);
    }
  }

  console.log("=== Seeding Completed Successfully ===");
  process.exit(0);
};

seedDistricts().catch((err) => {
  console.error("[SEED ERROR] Failed to seed database:", err);
  process.exit(1);
});
