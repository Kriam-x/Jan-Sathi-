import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import app from "./src/app.js";
import { seedRepresentativesAndWorkers } from "./src/utils/seedRepresentativesAndWorkers.js";
import { refreshDelhiFeed } from "./scraper/refreshDelhi.js";
import { getAllCivicCards } from "./scraper/pushToServer.js";
import { seedDelhiCivicData } from "./scraper/seedDelhi.js";

dotenv.config();

const PORT = process.env.PORT || 5000;
const REFRESH_INTERVAL_HOURS = parseInt(process.env.FEED_REFRESH_INTERVAL_HOURS || "6", 10);

connectDB()
  .then(async () => {
    // 1. Seed representatives and social workers
    try {
      await seedRepresentativesAndWorkers();
    } catch (err) {
      console.warn("Notice during representatives seed:", err.message);
    }

    app.listen(PORT, async () => {
      console.log(`⚙️  Civic Tracker Backend server running at http://localhost:${PORT}`);

      // 2. Ensure Delhi Civic Action Cards are seeded & synced into MongoDB
      try {
        console.log("[Startup] Syncing Delhi Civic Action Cards into MongoDB...");
        await seedDelhiCivicData();
      } catch (e) {
        console.warn("[Startup] Warning during initial civic card seed:", e.message);
      }

      // 3. Scheduled background feed refresh (Runs every X hours)
      const intervalMs = REFRESH_INTERVAL_HOURS * 60 * 60 * 1000;
      console.log(`🕒 Background Delhi Feed Auto-Refresh scheduled every ${REFRESH_INTERVAL_HOURS} hours.`);
      
      setInterval(async () => {
        console.log(`\n[${new Date().toISOString()}] 🔄 Running scheduled background Delhi civic feed refresh...`);
        try {
          await refreshDelhiFeed();
        } catch (err) {
          console.error("[Background Refresh Error]:", err.message);
        }
      }, intervalMs);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failure: ", err);
    process.exit(1);
  });
