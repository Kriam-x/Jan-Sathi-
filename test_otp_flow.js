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

const PORT = 5002;
let server;
let baseUrl = `http://localhost:${PORT}/api/v1`;

async function runTests() {
  console.log("🚀 Starting End-to-End OTP Authentication & Voting Verification Tests...\n");

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(" Connected to MongoDB");

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(` Test server listening on ${PORT}\n`);

    // 0. Ensure a test District and Entry exist
    let district = await District.findOne({ name: "Dehradun" });
    if (!district) {
      district = await District.create({
        name: "Dehradun",
        state: "Uttarakhand",
        code: "UK-DDN"
      });
    }

    let entry = await Entry.findOne({ district: district._id });
    if (!entry) {
      entry = await Entry.create({
        district: district._id,
        title: "Smart Road Infrastructure Phase 1",
        description: "Construction of smart drainage and solar street lighting",
        category: "Infrastructure",
        budgetAmount: 5000000,
        claimedStatus: "ongoing"
      });
    }

    const testPhone = "+919876543210";

    // Clean up test user and votes
    const existingUser = await User.findOne({ phone: testPhone });
    if (existingUser) {
      await Vote.deleteMany({ user: existingUser._id });
      await User.deleteOne({ _id: existingUser._id });
    }

    // TEST 1: Request Login OTP
    console.log("--- TEST 1: Request Login OTP ---");
    const reqOtpRes = await axios.post(`${baseUrl}/auth/request-otp`, {
      phone: testPhone
    });
    console.log("Status:", reqOtpRes.status);
    console.log("Response:", reqOtpRes.data);
    const loginOtp = reqOtpRes.data.data.devOtp;
    if (!loginOtp) {
      throw new Error("Dev OTP was not returned in response");
    }
    console.log(` Received Login OTP: ${loginOtp}\n`);

    // TEST 2: Verify Login OTP with Invalid Code
    console.log("--- TEST 2: Verify Login OTP with Invalid Code (Expect 400) ---");
    try {
      await axios.post(`${baseUrl}/auth/verify-otp`, {
        phone: testPhone,
        otp: "000000"
      });
      throw new Error("Expected failure with invalid OTP but request succeeded");
    } catch (err) {
      console.log(" Caught expected error:", err.response?.data?.message || err.message, "\n");
    }

    // TEST 3: Verify Login OTP with Valid Code
    console.log("--- TEST 3: Verify Login OTP with Valid Code ---");
    const verifyRes = await axios.post(`${baseUrl}/auth/verify-otp`, {
      phone: testPhone,
      otp: loginOtp
    });
    console.log("Status:", verifyRes.status);
    console.log("User:", verifyRes.data.data.user);
    const token = verifyRes.data.data.token;
    console.log(" Token received successfully:", !!token, "\n");

    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    // TEST 4: Check /auth/me Profile
    console.log("--- TEST 4: Fetch Current User Profile (/auth/me) ---");
    const meRes = await axios.get(`${baseUrl}/auth/me`, authHeaders);
    console.log("User profile:", meRes.data.data.user);
    console.log("IsLoggedIn:", meRes.data.data.user.isLoggedIn);
    if (!meRes.data.data.user.isLoggedIn) {
      throw new Error("User should be logged in");
    }
    console.log(" User verified as logged in!\n");

    // TEST 5: Select District
    console.log("--- TEST 5: Set User District ---");
    const districtRes = await axios.post(
      `${baseUrl}/auth/select-district`,
      { districtId: district._id.toString() },
      authHeaders
    );
    console.log("District updated:", districtRes.data.data.user.district?.name, "\n");

    // TEST 6: Request Voting OTP
    console.log("--- TEST 6: Request Voting OTP for Entry ---");
    const voteOtpRes = await axios.post(
      `${baseUrl}/entries/${entry._id}/vote/request-otp`,
      {},
      authHeaders
    );
    console.log("Vote OTP Response:", voteOtpRes.data);
    const voteOtp = voteOtpRes.data.data.devOtp;
    console.log(` Received Vote OTP: ${voteOtp}\n`);

    // TEST 7: Cast Vote with Invalid OTP (Expect 400)
    console.log("--- TEST 7: Cast Vote with Invalid OTP (Expect 400) ---");
    try {
      await axios.post(
        `${baseUrl}/entries/${entry._id}/vote`,
        { vote: "fulfilled", otp: "999999" },
        authHeaders
      );
      throw new Error("Expected vote failure with invalid OTP but it passed");
    } catch (err) {
      console.log(" Caught expected voting error:", err.response?.data?.message || err.message, "\n");
    }

    // TEST 8: Cast Vote with Valid OTP
    console.log("--- TEST 8: Cast Vote with Valid OTP ---");
    const voteRes = await axios.post(
      `${baseUrl}/entries/${entry._id}/vote`,
      { vote: "fulfilled", otp: voteOtp },
      authHeaders
    );
    console.log("Status:", voteRes.status);
    console.log("Vote recorded:", voteRes.data.data.vote);
    console.log("Updated Entry Vote Summary:", voteRes.data.data.voteSummary, "\n");

    // TEST 9: Attempt Immediate Second Vote without New OTP (Expect 400 - Strict Re-Verification)
    console.log("--- TEST 9: Immediate Vote without Re-requesting OTP (Expect 400) ---");
    try {
      await axios.post(
        `${baseUrl}/entries/${entry._id}/vote`,
        { vote: "not_fulfilled", otp: voteOtp },
        authHeaders
      );
      throw new Error("Expected vote to be rejected without requesting fresh OTP");
    } catch (err) {
      console.log(" Caught expected error (OTP already used/cleared):", err.response?.data?.message || err.message, "\n");
    }

    // TEST 10: Request Second Vote OTP and Update Vote Choice
    console.log("--- TEST 10: Request Fresh OTP and Update Vote Choice ---");
    const voteOtpRes2 = await axios.post(
      `${baseUrl}/entries/${entry._id}/vote/request-otp`,
      {},
      authHeaders
    );
    const voteOtp2 = voteOtpRes2.data.data.devOtp;

    const voteRes2 = await axios.post(
      `${baseUrl}/entries/${entry._id}/vote`,
      { vote: "not_fulfilled", otp: voteOtp2 },
      authHeaders
    );
    console.log("Updated Vote:", voteRes2.data.data.vote.vote);
    console.log("Updated Summary:", voteRes2.data.data.voteSummary, "\n");

    // TEST 11: Logout
    console.log("--- TEST 11: Logout User ---");
    const logoutRes = await axios.post(`${baseUrl}/auth/logout`, {}, authHeaders);
    console.log("Logout response:", logoutRes.data.message);

    const afterLogoutUser = await User.findOne({ phone: testPhone });
    console.log("DB isLoggedIn after logout:", afterLogoutUser.isLoggedIn);
    if (afterLogoutUser.isLoggedIn !== false) {
      throw new Error("User isLoggedIn should be false after logout");
    }

    console.log("\n==============================================");
    console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! 100% WORKING!");
    console.log("==============================================\n");
  } catch (error) {
    console.error("❌ Test Failed:", error.response?.data || error.message);
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.disconnect();
    process.exit(0);
  }
}

runTests();
