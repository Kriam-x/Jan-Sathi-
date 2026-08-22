import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./src/models/User.js";
import { District } from "./src/models/District.js";
import { Representative } from "./src/models/Representative.js";
import { SocialWorker } from "./src/models/SocialWorker.js";
import { seedRepresentativesAndWorkers } from "./src/utils/seedRepresentativesAndWorkers.js";
import app from "./src/app.js";
import http from "http";
import axios from "axios";

dotenv.config();

const PORT = 5008;
let server;
let baseUrl = `http://localhost:${PORT}/api/v1`;

async function runRepresentativesAndWorkersTest() {
  console.log("🚀 Testing Representatives, Social Workers / Volunteers & District Aggregation APIs...\n");

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(" Connected to MongoDB");

    // Ensure Dehradun test district exists
    let district = await District.findOne({ code: "UK-DDN" });
    if (!district) {
      district = await District.create({
        name: "Dehradun",
        state: "Uttarakhand",
        code: "UK-DDN",
        location: { type: "Point", coordinates: [78.0322, 30.3165] }
      });
    }

    // Run seeding utility
    await seedRepresentativesAndWorkers();

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(` Test server listening on ${PORT}\n`);

    // TEST 1: GET /api/v1/districts/uk-ddn (District Detail Aggregation)
    console.log("--- TEST 1: Fetch District Details (GET /districts/uk-ddn) ---");
    const distRes = await axios.get(`${baseUrl}/districts/uk-ddn`);
    const distData = distRes.data.data;
    console.log("Status:", distRes.status);
    console.log("District Name:", distData.name);
    console.log("District Slug:", distData.slug);
    console.log("Entry Count:", distData.entryCount);
    console.log("Votes Cast:", distData.votesCast);
    console.log("Grievance URL:", distData.grievanceUrl);

    if (distData.votesCast === undefined || !distData.grievanceUrl) {
      throw new Error("District detail aggregation missing votesCast or grievanceUrl!");
    }
    console.log(" District detail aggregation verified!\n");

    // TEST 2: GET /api/v1/districts/uk-ddn/representatives
    console.log("--- TEST 2: Fetch District Representatives (GET /districts/uk-ddn/representatives) ---");
    const repsRes = await axios.get(`${baseUrl}/districts/uk-ddn/representatives`);
    const repsList = repsRes.data.data.representatives;
    console.log("Status:", repsRes.status);
    console.log("Representatives Count:", repsList.length);
    console.log("Sample Rep:", repsList[0]?.name, "-", repsList[0]?.designation);

    if (!Array.isArray(repsList) || repsList.length === 0) {
      throw new Error("Representatives endpoint returned empty array!");
    }
    console.log(" District representatives verified!\n");

    // TEST 3: GET /api/v1/social-workers?district=uk-ddn
    console.log("--- TEST 3: Fetch Social Workers / Volunteers (GET /social-workers?district=uk-ddn) ---");
    const workersRes = await axios.get(`${baseUrl}/social-workers?district=uk-ddn`);
    const workersList = workersRes.data.data.socialWorkers;
    console.log("Status:", workersRes.status);
    console.log("Volunteers Count:", workersList.length);
    console.log("Sample Volunteer:", workersList[0]?.name, "-", workersList[0]?.organisation);

    if (!Array.isArray(workersList) || workersList.length === 0) {
      throw new Error("Social workers endpoint returned empty array!");
    }
    console.log(" Social workers listing verified!\n");

    // TEST 4: POST /api/v1/social-workers (Register Volunteer)
    console.log("--- TEST 4: Register Volunteer (POST /social-workers) ---");
    const regRes = await axios.post(`${baseUrl}/social-workers`, {
      name: "TEST_VOLUNTEER Vikram Anand",
      phone: "+919876543322",
      email: "vikram@testvolunteers.org",
      organisation: "Dehradun Youth Forum",
      experience: "3 years",
      pastExperience: "Organized ward sanitation drives.",
      fields: ["sanitation", "road"],
      districts: ["uk-ddn"],
      about: "Active youth volunteer in Dehradun."
    });

    console.log("Status:", regRes.status);
    console.log("Registered Volunteer ID:", regRes.data.data.socialWorker.id);
    console.log("Registered Name:", regRes.data.data.socialWorker.name);
    console.log(" Volunteer registration verified!\n");

    // Clean up test registered volunteer
    await SocialWorker.deleteOne({ phone: "+919876543322" });

    console.log("=========================================================================");
    console.log("🎉 ALL REPRESENTATIVES, VOLUNTEERS & DISTRICT AGGREGATION TESTS PASSED!");
    console.log("=========================================================================\n");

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

runRepresentativesAndWorkersTest();
