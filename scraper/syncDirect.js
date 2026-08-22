import dotenv from "dotenv";
import connectDB from "../src/config/db.js";
import { syncCardsToMongoDB } from "./pushToServer.js";
import { seedDelhiCivicData } from "./seedDelhi.js";
import mongoose from "mongoose";

dotenv.config();

async function run() {
    console.log("\n=======================================================");
    console.log(" 🚀 [JAN-SAKSHI] DIRECT MONGODB SYNC & SEED PIPELINE");
    console.log("=======================================================\n");
    
    await connectDB();
    await seedDelhiCivicData();
    await syncCardsToMongoDB();
    
    console.log("\n=======================================================");
    console.log(" ✅ All Civic Action Cards are now LIVE in MongoDB Atlas!");
    console.log("=======================================================\n");
    await mongoose.disconnect();
    process.exit(0);
}

run().catch((e) => {
    console.error("Direct sync error:", e);
    process.exit(1);
});
