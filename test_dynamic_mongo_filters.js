import mongoose from "mongoose";
import dotenv from "dotenv";
import { District } from "./src/models/District.js";
import { Entry } from "./src/models/Entry.js";
import app from "./src/app.js";
import http from "http";
import axios from "axios";

dotenv.config();

const PORT = 5004;
let server;
let baseUrl = `http://localhost:${PORT}/api/v1`;

async function testDynamicMongoFilters() {
  console.log("🚀 Testing Dynamic MongoDB-Driven Filters & Data Endpoints...\n");

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(" Connected to MongoDB");

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(` Test server listening on ${PORT}\n`);

    // Setup sample district & entries directly in Mongo
    let district = await District.findOne({ name: "Dehradun" });
    if (!district) {
      district = await District.create({
        name: "Dehradun",
        state: "Uttarakhand",
        code: "UK-DDN"
      });
    }

    // Insert dynamic records with various fields in Mongo
    await Entry.deleteMany({ title: { $regex: "^DYNAMIC_TEST_" } });

    await Entry.create([
      {
        district: district._id,
        title: "DYNAMIC_TEST_ High Court Land Judgment",
        category: "Judicial Orders",
        subCategory: "land_disputes",
        sourceType: "court_judgment",
        claimedStatus: "completed"
      },
      {
        district: district._id,
        title: "DYNAMIC_TEST_ Smart Water Treatment Tender",
        category: "Public Utilities",
        subCategory: "water_supply",
        sourceType: "government_tender",
        claimedStatus: "ongoing"
      },
      {
        district: district._id,
        title: "DYNAMIC_TEST_ District Hospital Oxygen Plant",
        category: "Healthcare Infrastructure",
        subCategory: "medical",
        sourceType: "tender",
        claimedStatus: "delayed"
      }
    ]);

    console.log(" Seeded dynamic entries directly into MongoDB.\n");

    // TEST 1: Call GET /api/v1/entries/filters
    console.log("--- TEST 1: Call GET /api/v1/entries/filters ---");
    const filtersRes = await axios.get(`${baseUrl}/entries/filters`);
    console.log("Status:", filtersRes.status);
    console.log("Categories in MongoDB:", filtersRes.data.data.categories);
    console.log("SubCategories in MongoDB:", filtersRes.data.data.subCategories);
    console.log("SourceTypes in MongoDB:", filtersRes.data.data.sourceTypes);
    console.log("ClaimedStatuses in MongoDB:", filtersRes.data.data.claimedStatuses);

    if (!filtersRes.data.data.categories.includes("Judicial Orders") || !filtersRes.data.data.categories.includes("Public Utilities")) {
      throw new Error("Dynamic categories failed to fetch directly from MongoDB!");
    }
    if (!filtersRes.data.data.subCategories.includes("land_disputes") || !filtersRes.data.data.subCategories.includes("water_supply")) {
      throw new Error("Dynamic sub-categories failed to fetch directly from MongoDB!");
    }
    console.log(" Dynamic MongoDB filter metadata verified!\n");

    // TEST 2: Filter GET /entries using dynamic category & subCategory
    console.log("--- TEST 2: Filter GET /entries with dynamic Mongo fields ---");
    const queryCategory = filtersRes.data.data.categories.find((c) => c === "Public Utilities");
    const querySubCat = filtersRes.data.data.subCategories.find((s) => s === "water_supply");

    const entriesRes = await axios.get(`${baseUrl}/entries?category=${encodeURIComponent(queryCategory)}&subCategory=${encodeURIComponent(querySubCat)}`);
    console.log("Status:", entriesRes.status);
    console.log("Entries returned count:", entriesRes.data.data.entries.length);
    console.log("Title returned:", entriesRes.data.data.entries[0]?.title);

    if (entriesRes.data.data.entries.length !== 1 || entriesRes.data.data.entries[0].subCategory !== "water_supply") {
      throw new Error("Query with dynamic MongoDB parameters failed!");
    }
    console.log(" Querying entries using dynamic MongoDB fields verified!\n");

    // Clean up
    await Entry.deleteMany({ title: { $regex: "^DYNAMIC_TEST_" } });

    console.log("==============================================");
    console.log("🎉 ALL DYNAMIC MONGO FILTER TESTS PASSED 100%!");
    console.log("==============================================\n");
  } catch (err) {
    console.error("❌ Test Failed:", err.response?.data || err.message);
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.disconnect();
    process.exit(0);
  }
}

testDynamicMongoFilters();
