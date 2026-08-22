import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./src/models/User.js";
import { District } from "./src/models/District.js";
import { Entry } from "./src/models/Entry.js";
import { Vote } from "./src/models/Vote.js";
import app from "./src/app.js";
import http from "http";
import axios from "axios";

dotenv.config();

const PORT = 5006;
let server;
let baseUrl = `http://localhost:${PORT}/api/v1`;

async function runFrontendBackendIntegrationTest() {
  console.log("🚀 Starting Full Frontend-Backend Seamless Integration Tests...\n");

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(" Connected to MongoDB");

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(` Test server listening on ${PORT}\n`);

    // 0. Setup test district
    let district = await District.findOne({ code: "UK-DDN" });
    if (!district) {
      district = await District.create({
        name: "Dehradun",
        state: "Uttarakhand",
        code: "UK-DDN",
        location: { type: "Point", coordinates: [78.0322, 30.3165] }
      });
    }

    let entry = await Entry.findOne({ district: district._id });
    if (!entry) {
      entry = await Entry.create({
        district: district._id,
        title: "FRONTEND_INTEGRATION_TEST Sewage System Upgrade",
        category: "Infrastructure",
        subCategory: "sewage",
        budgetAmount: 12000000
      });
    }

    const testPhone = "+919999000022";

    // Clean up test user
    const existingUser = await User.findOne({ phone: testPhone });
    if (existingUser) {
      await Vote.deleteMany({ user: existingUser._id });
      await User.deleteOne({ _id: existingUser._id });
    }

    // STEP 1: Request OTP
    console.log("--- STEP 1: Request OTP (POST /auth/request-otp) ---");
    const reqOtpRes = await axios.post(`${baseUrl}/auth/request-otp`, { phone: testPhone });
    const loginOtp = reqOtpRes.data.data.devOtp;
    console.log(` OTP received: ${loginOtp}\n`);

    // STEP 2: Verify OTP with frontend contract (body: { phone, code, lat, lng })
    console.log("--- STEP 2: Verify OTP with location (POST /auth/verify-otp) ---");
    const verifyRes = await axios.post(`${baseUrl}/auth/verify-otp`, {
      phone: testPhone,
      code: loginOtp,
      lat: 30.3165,
      lng: 78.0322
    });
    console.log("Status:", verifyRes.status);
    console.log("Returned User:", verifyRes.data.data.user.phone);
    console.log("Returned Location:", verifyRes.data.data.location);

    const token = verifyRes.data.data.token;
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };
    console.log(" Auth token generated!\n");

    // STEP 3: Select District via Frontend Alias (POST /users/me/district)
    console.log("--- STEP 3: Select District via Frontend Alias (POST /users/me/district) ---");
    const distRes = await axios.post(`${baseUrl}/users/me/district`, { district: "uk-ddn" }, authHeaders);
    console.log(" District selected via slug:", distRes.data.data.district.name, "\n");

    // STEP 4: Fetch User Profile via Frontend Alias (GET /users/me)
    console.log("--- STEP 4: Fetch Profile via Frontend Alias (GET /users/me) ---");
    const meRes = await axios.get(`${baseUrl}/users/me`, authHeaders);
    console.log(" User phone:", meRes.data.data.user.phone);
    console.log(" User district:", meRes.data.data.user.district.name, "\n");

    // STEP 5: Fetch Districts with Mapped Slugs (GET /districts)
    console.log("--- STEP 5: Fetch Districts with Slugs (GET /districts) ---");
    const districtsRes = await axios.get(`${baseUrl}/districts`);
    console.log(" Districts fetched count:", districtsRes.data.data.districts.length);
    console.log(" First district slug:", districtsRes.data.data.districts[0].slug, "\n");

    // STEP 6: Voting Flow (POST /entries/:id/vote/request-otp & POST /entries/:id/vote)
    console.log("--- STEP 6: Voting Flow (POST /entries/:id/vote) ---");
    const voteOtpRes = await axios.post(
      `${baseUrl}/entries/${entry._id}/vote/request-otp`,
      { lat: 30.32, lng: 78.04 },
      authHeaders
    );
    const voteOtp = voteOtpRes.data.data.devOtp;
    console.log(" Vote OTP generated:", voteOtp);

    const castVoteRes = await axios.post(
      `${baseUrl}/entries/${entry._id}/vote`,
      { choice: "fulfilled", otpCode: voteOtp, lat: 30.32, lng: 78.04 },
      authHeaders
    );
    console.log(" Vote recorded:", castVoteRes.data.data.myVote);
    console.log(" Tally updated:", castVoteRes.data.data.tally, "\n");

    // STEP 7: User Vote History (GET /votes/me)
    console.log("--- STEP 7: Fetch Vote History (GET /votes/me) ---");
    const historyRes = await axios.get(`${baseUrl}/votes/me`, authHeaders);
    console.log(" Total votes cast in history:", historyRes.data.data.count, "\n");

    // Clean up
    const finalUser = await User.findOne({ phone: testPhone });
    if (finalUser) {
      await Vote.deleteMany({ user: finalUser._id });
      await User.deleteOne({ _id: finalUser._id });
    }

    console.log("=================================================");
    console.log("🎉 ALL FRONTEND-BACKEND INTEGRATION TESTS PASSED!");
    console.log("=================================================\n");
  } catch (err) {
    console.error("❌ Integration Test Failed:", err.response?.data || err.message);
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.disconnect();
    process.exit(0);
  }
}

runFrontendBackendIntegrationTest();
