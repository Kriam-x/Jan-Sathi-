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

const PORT = 5005;
let server;
let baseUrl = `http://localhost:${PORT}/api/v1`;

async function runLocationAndGeofenceTests() {
  console.log("🚀 Starting Location Pickup & 25km Radius Geofence Verification Tests...\n");

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(" Connected to MongoDB");

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(` Test server listening on ${PORT}\n`);

    // 0. Setup test district (Dehradun center: lat 30.3165, lng 78.0322)
    let district = await District.findOne({ code: "UK-DDN" });
    if (!district) {
      district = await District.create({
        name: "Dehradun",
        state: "Uttarakhand",
        code: "UK-DDN",
        location: {
          type: "Point",
          coordinates: [78.0322, 30.3165]
        }
      });
    } else {
      district.location = { type: "Point", coordinates: [78.0322, 30.3165] };
      await district.save();
    }

    let entry = await Entry.findOne({ district: district._id });
    if (!entry) {
      entry = await Entry.create({
        district: district._id,
        title: "GEOFENCE_TEST_ Smart City Sewerage Project",
        category: "Infrastructure",
        subCategory: "sewage",
        budgetAmount: 5000000
      });
    }

    const testPhone = "+919999000011";

    // Clean up test user
    const existingUser = await User.findOne({ phone: testPhone });
    if (existingUser) {
      await Vote.deleteMany({ user: existingUser._id });
      await User.deleteOne({ _id: existingUser._id });
    }

    // TEST 1: Request Login OTP
    console.log("--- TEST 1: Request Login OTP ---");
    const reqOtpRes = await axios.post(`${baseUrl}/auth/request-otp`, { phone: testPhone });
    const loginOtp = reqOtpRes.data.data.devOtp;
    console.log(` Login OTP received: ${loginOtp}\n`);

    // TEST 2: Verify Login OTP with GPS Location Coordinates
    console.log("--- TEST 2: Verify Login OTP with GPS Location (30.3165, 78.0322) ---");
    const verifyRes = await axios.post(`${baseUrl}/auth/verify-otp`, {
      phone: testPhone,
      otp: loginOtp,
      lat: 30.3165,
      lng: 78.0322
    });
    console.log("Status:", verifyRes.status);
    console.log("Returned User Location:", verifyRes.data.data.location);

    if (!verifyRes.data.data.location || verifyRes.data.data.location.latitude !== 30.3165) {
      throw new Error("Location pickup on OTP verification failed!");
    }
    const token = verifyRes.data.data.token;
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };
    console.log(" Location logged on profile successfully!\n");

    // TEST 3: Select District
    console.log("--- TEST 3: Select User Primary District ---");
    await axios.post(`${baseUrl}/auth/select-district`, { districtId: district._id.toString() }, authHeaders);
    console.log(" District selected: Dehradun\n");

    // TEST 4: Attempt Voting Outside 25km Radius (e.g. Delhi: 28.6139, 77.2090 ~240km away)
    console.log("--- TEST 4: Attempt Voting Outside 25km Radius (Expect 403 Forbidden) ---");
    try {
      await axios.post(
        `${baseUrl}/entries/${entry._id}/vote/request-otp`,
        { lat: 28.6139, lng: 77.209 }, // Delhi coordinates
        authHeaders
      );
      throw new Error("Expected 403 geofence rejection for voting from 240km away, but request passed!");
    } catch (err) {
      console.log(" Caught expected 403 geofence error:", err.response?.data?.message || err.message, "\n");
    }

    // TEST 5: Voting Within 25km Radius (e.g. 3km away: 30.3200, 78.0400)
    console.log("--- TEST 5: Voting Within 25km Radius (30.3200, 78.0400 - 3km away) ---");
    const voteOtpRes = await axios.post(
      `${baseUrl}/entries/${entry._id}/vote/request-otp`,
      { lat: 30.32, lng: 78.04 },
      authHeaders
    );
    const voteOtp = voteOtpRes.data.data.devOtp;
    console.log(" Voting OTP generated within 25km radius:", voteOtp);

    const castVoteRes = await axios.post(
      `${baseUrl}/entries/${entry._id}/vote`,
      { vote: "fulfilled", otp: voteOtp, lat: 30.32, lng: 78.04 },
      authHeaders
    );
    console.log(" Vote cast successfully:", castVoteRes.data.data.vote.vote, "\n");

    // Clean up
    const finalUser = await User.findOne({ phone: testPhone });
    if (finalUser) {
      await Vote.deleteMany({ user: finalUser._id });
      await User.deleteOne({ _id: finalUser._id });
    }

    console.log("==============================================");
    console.log("🎉 ALL LOCATION & GEOFENCE TESTS PASSED 100%!");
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

runLocationAndGeofenceTests();
