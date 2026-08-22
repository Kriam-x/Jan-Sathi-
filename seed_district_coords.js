/**
 * One-off script to patch all districts that are missing coordinates.
 * Run once: node seed_district_coords.js
 */
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

// Known centroid coordinates for Indian districts (lng, lat) in GeoJSON order
const DISTRICT_COORDS = {
  "MH-MUMBAI-CITY": [72.8777, 19.076],
  "MH-MUMBAI": [72.8777, 19.076],
  "MH-PUNE": [73.8567, 18.5204],
  "DL-CENTRAL": [77.2295, 28.6562],
  "DL-SOUTH": [77.2167, 28.5245],
  "DL-NORTH": [77.2167, 28.7041],
  "DL-EAST": [77.3167, 28.6139],
  "DL-WEST": [77.1025, 28.6667],
  "DL-NEW-DELHI": [77.209, 28.6139],
  "UK-DDN": [78.0322, 30.3165],
  "UK-HARIDWAR": [78.1642, 29.9457],
  "UP-LUCKNOW": [80.9462, 26.8467],
  "KA-BENGALURU": [77.5946, 12.9716],
  "KA-MYSURU": [76.6394, 12.2958],
  "KL-ERNAKULAM": [76.2673, 9.9312],
  "MH-NASHIK": [73.7898, 19.9975],
  "MH-NAGPUR": [79.0882, 21.1458],
  "RJ-JAIPUR": [75.7873, 26.9124],
  "GJ-AHMEDABAD": [72.5714, 23.0225],
  "TN-CHENNAI": [80.2707, 13.0827],
  "WB-KOLKATA": [88.3639, 22.5726],
  "MP-BHOPAL": [77.4126, 23.2599],
  "AP-HYDERABAD": [78.4867, 17.385],
};

async function seedCoordinates() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB:", mongoose.connection.name);

  const db = mongoose.connection.db;
  const collection = db.collection("districts");

  const districts = await collection.find({}).toArray();
  console.log(`Found ${districts.length} districts`);

  let updated = 0;
  for (const d of districts) {
    const coords = d.location?.coordinates;
    const hasCoords = Array.isArray(coords) && coords.length === 2 && (coords[0] !== 0 || coords[1] !== 0);

    if (!hasCoords) {
      const knownCoords = DISTRICT_COORDS[d.code];
      if (knownCoords) {
        await collection.updateOne(
          { _id: d._id },
          { $set: { "location.type": "Point", "location.coordinates": knownCoords } }
        );
        console.log(`  Updated ${d.name} (${d.code}): [${knownCoords}]`);
        updated++;
      } else {
        console.warn(`  ⚠️  No known coords for ${d.name} (${d.code}) — skipping`);
      }
    } else {
      console.log(`  ✓ ${d.name} (${d.code}) already has coords [${coords}]`);
    }
  }

  console.log(`\nDone. Updated ${updated} districts.`);
  await mongoose.disconnect();
}

seedCoordinates().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
