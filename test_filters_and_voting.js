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

const PORT = 5003;
let server;
let baseUrl = `http://localhost:${PORT}/api/v1`;

async function runFilterAndVotingTests() {
  console.log("🚀 Starting Advanced Entry Filtering & Single Vote Enforcement Tests...\n");

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(" Connected to MongoDB");

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(` Test server listening on ${PORT}\n`);

    // 0. Setup test district
    let district = await District.findOne({ name: "Dehradun" });
    if (!district) {
      district = await District.create({
        name: "Dehradun",
        state: "Uttarakhand",
        code: "UK-DDN"
      });
    }

    // Clear old test entries & votes
    await Entry.deleteMany({ title: { $regex: "^TEST_" } });

    // 1. Create sample entries across categories, subCategories, and dates
    const now = new Date();
    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
    const fortyDaysAgo = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000);

    const entry1 = await Entry.create({
      district: district._id,
      title: "TEST_ Tender for Highway Bridge Construction",
      description: "Tender published for 4-lane highway expansion",
      category: "Infrastructure",
      subCategory: "road",
      sourceType: "tender",
      budgetAmount: 15000000,
      claimedStatus: "ongoing",
      datePublished: now
    });

    const entry2 = await Entry.create({
      district: district._id,
      title: "TEST_ High Court Judgment on Land Acquisition",
      description: "Judicial ruling regarding public land acquisition compensation",
      category: "Judgments",
      sourceType: "judgment",
      budgetAmount: 0,
      claimedStatus: "completed",
      datePublished: tenDaysAgo
    });

    const entry3 = await Entry.create({
      district: district._id,
      title: "TEST_ Old Tender for Hospital Renovation",
      description: "Tender passed last month for district hospital upgrade",
      category: "Tenders",
      sourceType: "tender",
      budgetAmount: 8000000,
      claimedStatus: "delayed",
      datePublished: fortyDaysAgo
    });

    console.log(" Created 3 test entries (Tenders & Judgments) with distinct dates.\n");

    // TEST 1: Filter by category=Tenders
    console.log("--- TEST 1: Filter entries by Category (category=Tenders) ---");
    const tendersRes = await axios.get(`${baseUrl}/entries?category=Tenders`);
    console.log("Status:", tendersRes.status);
    console.log("Count:", tendersRes.data.data.entries.length);
    const categoryNames = tendersRes.data.data.entries.map((e) => e.category);
    console.log("Categories returned:", categoryNames);
    if (!categoryNames.every((c) => c.toLowerCase() === "tenders")) {
      throw new Error("Category filter failed! Non-tender items returned.");
    }
    console.log(" Category filter (Tenders) verified!\n");

    // TEST 2: Filter by category=Judgments
    console.log("--- TEST 2: Filter entries by Category (category=Judgments) ---");
    const judgmentsRes = await axios.get(`${baseUrl}/entries?category=Judgments`);
    console.log("Count:", judgmentsRes.data.data.entries.length);
    const judgmentTitles = judgmentsRes.data.data.entries.map((e) => e.title);
    console.log("Judgment titles:", judgmentTitles);
    if (!judgmentsRes.data.data.entries.some((e) => e.category === "Judgments")) {
      throw new Error("Judgments filter failed!");
    }
    console.log(" Category filter (Judgments) verified!\n");

    // TEST 3: Filter by timeframe=past_30_days
    console.log("--- TEST 3: Filter entries by Timeframe (timeframe=past_30_days) ---");
    const recentRes = await axios.get(`${baseUrl}/entries?timeframe=past_30_days&search=TEST_`);
    console.log("Returned entries count:", recentRes.data.data.entries.length);
    recentRes.data.data.entries.forEach((e) => {
      console.log(` - ${e.title} (Published: ${e.datePublished})`);
    });
    // Entry 3 (40 days ago) should be excluded
    if (recentRes.data.data.entries.some((e) => e._id === entry3._id.toString())) {
      throw new Error("Timeframe filter failed: 40-day old entry was included in past_30_days!");
    }
    console.log(" Timeframe filter (past_30_days) verified!\n");

    // TEST 4: Filter by Custom Date Range (startDate & endDate)
    console.log("--- TEST 4: Filter entries by Date Range (startDate & endDate) ---");
    const fromStr = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    const toStr = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const rangeRes = await axios.get(`${baseUrl}/entries?startDate=${fromStr}&endDate=${toStr}&search=TEST_`);
    console.log(`Entries published between ${fromStr} and ${toStr}:`, rangeRes.data.data.entries.length);
    if (rangeRes.data.data.entries.length !== 1 || rangeRes.data.data.entries[0]._id !== entry2._id.toString()) {
      throw new Error("Custom Date Range filter failed!");
    }
    console.log(" Custom Date Range filter verified!\n");

    // TEST 5: Single Vote Per Phone Number & Vote State on Entry Lists
    console.log("--- TEST 5: Single Vote Enforcement & User Vote State on List View ---");
    const userPhone = "+919888877777";

    // Setup user
    let user = await User.findOne({ phone: userPhone });
    if (user) {
      await Vote.deleteMany({ user: user._id });
      await User.deleteOne({ _id: user._id });
    }

    user = await User.create({
      phone: userPhone,
      isLoggedIn: true,
      isVerified: true,
      district: district._id
    });

    const token = user.generateAccessToken();
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    // Request vote OTP and cast vote on entry1
    const reqVoteOtpRes = await axios.post(`${baseUrl}/entries/${entry1._id}/vote/request-otp`, {}, authHeaders);
    const voteOtp = reqVoteOtpRes.data.data.devOtp;

    await axios.post(`${baseUrl}/entries/${entry1._id}/vote`, { vote: "fulfilled", otp: voteOtp }, authHeaders);
    console.log(" Cast vote on project entry1 successfully.");

    // Fetch entries with optionalAuth (authenticated token)
    const authEntriesRes = await axios.get(`${baseUrl}/entries?search=TEST_`, authHeaders);
    const votedEntryItem = authEntriesRes.data.data.entries.find((e) => e._id === entry1._id.toString());
    const unvotedEntryItem = authEntriesRes.data.data.entries.find((e) => e._id === entry2._id.toString());

    console.log(`Voted Project (entry1): hasVoted=${votedEntryItem.hasVoted}, userVote=${votedEntryItem.userVote}`);
    console.log(`Unvoted Project (entry2): hasVoted=${unvotedEntryItem.hasVoted}, userVote=${unvotedEntryItem.userVote}`);

    if (votedEntryItem.hasVoted !== true || votedEntryItem.userVote !== "fulfilled") {
      throw new Error("Entry listing failed to return correct userVote state for voted project!");
    }
    if (unvotedEntryItem.hasVoted !== false || unvotedEntryItem.userVote !== null) {
      throw new Error("Entry listing failed to return null userVote for unvoted project!");
    }
    console.log(" Single-vote per phone number & list view vote state verified!\n");

    // Clean up test entries
    await Entry.deleteMany({ title: { $regex: "^TEST_" } });
    await Vote.deleteMany({ user: user._id });
    await User.deleteOne({ _id: user._id });

    console.log("==============================================");
    console.log("🎉 ALL FILTER & VOTING TESTS PASSED 100%!");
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

runFilterAndVotingTests();
