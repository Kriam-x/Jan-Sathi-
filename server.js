import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import app from "./src/app.js";
import { seedRepresentativesAndWorkers } from "./src/utils/seedRepresentativesAndWorkers.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

connectDB()
  .then(async () => {
    await seedRepresentativesAndWorkers();
    app.listen(PORT, () => {
      console.log(`⚙️  Civic Tracker Backend server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failure: ", err);
    process.exit(1);
  });
