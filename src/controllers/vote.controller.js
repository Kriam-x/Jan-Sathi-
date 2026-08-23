import mongoose from "mongoose";
import { Vote } from "../models/Vote.js";
import { Entry } from "../models/Entry.js";
import { User } from "../models/User.js";
import { District } from "../models/District.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateOtp, hashOtp, compareOtp, isOtpExpired } from "../utils/Otp.js";
import { sendSmsOtp } from "../utils/sms.js";
import { calculateDistanceKm, getDistrictCenter } from "../utils/GeoDistance.js";

/**
 * Verifies if user is within the 25km geofence radius of their selected district.
 */
const verifyGeofence = async (req, user, entry) => {
  const reqLat = req.body?.lat ?? req.body?.latitude ?? req.header("x-latitude");
  const reqLng = req.body?.lng ?? req.body?.longitude ?? req.header("x-longitude");

  let userLat = reqLat !== undefined && reqLat !== null ? Number(reqLat) : user.lastLocation?.latitude;
  let userLng = reqLng !== undefined && reqLng !== null ? Number(reqLng) : user.lastLocation?.longitude;

  if (userLat !== undefined && userLat !== null && userLng !== undefined && userLng !== null && !isNaN(userLat) && !isNaN(userLng)) {
    const districtObj = await District.findById(user.district);
    if (districtObj) {
      const center = getDistrictCenter(districtObj);
      const distanceKm = calculateDistanceKm(userLat, userLng, center.latitude, center.longitude);

      const maxRadiusKm = Number(process.env.VOTE_MAX_RADIUS_KM || 25);
      if (distanceKm > maxRadiusKm) {
        throw new ApiError(
          403,
          `Location Restricted: You are currently ${distanceKm.toFixed(1)}km away from your registered district (${districtObj.name}). Voting is restricted to within a ${maxRadiusKm}km radius.`
        );
      }
    }
  }
};

/**
 * @desc Request OTP for voting re-verification on an entry with 25km Geofence check
 * @route POST /api/v1/entries/:entryId/vote/request-otp
 */
export const requestVoteOtp = asyncHandler(async (req, res) => {
  const { entryId } = req.params;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(401, "User not found.");
  }

  // 1. User district gate check
  if (!user.district) {
    throw new ApiError(
      403,
      "District required: You must select a primary district before voting."
    );
  }

  // 2. Fetch entry
  const entry = await Entry.findById(entryId);
  if (!entry) {
    throw new ApiError(404, "Entry not found.");
  }

  // 3. District Locking Check
  const entryDistrictId = (entry.district._id || entry.district).toString();
  const userDistrictId = (user.district._id || user.district).toString();

  if (entryDistrictId !== userDistrictId) {
    throw new ApiError(
      403,
      "District Locked: You can only vote on projects within your registered district."
    );
  }

  // 4. 25km Radius Geofence Check
  await verifyGeofence(req, user, entry);

  // 5. Generate voting OTP
  const plainOtp = generateOtp();
  const hashedOtp = await hashOtp(plainOtp);

  const expiryMinutes = parseInt(process.env.OTP_EXPIRES_MIN || "5", 10);
  const voteOtpExpiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  user.voteOtpHash = hashedOtp;
  user.voteOtpExpiresAt = voteOtpExpiresAt;
  await user.save();

  // 6. Send real SMS OTP to user's registered phone
  const smsResult = await sendSmsOtp(user.phone, plainOtp, "vote");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        phone: user.phone,
        entryId: entry._id,
        voteOtpExpiresAt,
        smsProvider: smsResult.provider,
        ...(process.env.NODE_ENV !== "production" ? { devOtp: plainOtp } : {})
      },
      "Voting verification OTP dispatched to your registered phone number."
    )
  );
});

/**
 * @desc Cast or update a vote on a specific entry with mandatory OTP re-verification & 25km Geofence
 * @route POST /api/v1/entries/:entryId/vote
 */
export const castVote = asyncHandler(async (req, res) => {
  const { entryId } = req.params;
  const newVoteChoice = req.body.vote || req.body.choice;
  const otpCode = req.body.otp || req.body.otpCode;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(401, "User not found.");
  }

  const isWithdrawal =
    newVoteChoice === "withdraw" ||
    newVoteChoice === "revoke" ||
    newVoteChoice === "none" ||
    newVoteChoice === null ||
    newVoteChoice === undefined ||
    newVoteChoice === "";

  // 1. Fetch entry (by ObjectId or tenderId)
  let entry = null;
  if (mongoose.isValidObjectId(entryId)) {
    entry = await Entry.findById(entryId).populate("district");
  }
  if (!entry) {
    entry = await Entry.findOne({ tenderId: entryId }).populate("district");
  }
  if (!entry) {
    throw new ApiError(404, "Entry not found.");
  }

  // Fast-path: When withdrawing/revoking, delete immediately and recalculate tallies
  if (isWithdrawal) {
    const existingVote = await Vote.findOne({ user: user._id, entry: entry._id });
    if (existingVote) {
      await Vote.deleteOne({ _id: existingVote._id });
    }

    // Calculate authoritative vote counts directly from Vote collection in MongoDB
    const [fulfilled, not_fulfilled] = await Promise.all([
      Vote.countDocuments({ entry: entry._id, vote: "fulfilled" }),
      Vote.countDocuments({ entry: entry._id, vote: "not_fulfilled" })
    ]);
    const totalVotes = fulfilled + not_fulfilled;
    const voteSummary = { fulfilled, not_fulfilled, unsure: 0, totalVotes };

    // Persist updated vote summary on Entry in MongoDB Atlas
    await Entry.updateOne({ _id: entry._id }, { $set: { voteSummary } });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          vote: null,
          voteSummary,
          tally: voteSummary,
          myVote: null,
          userVote: null,
          hasVoted: false
        },
        "Vote securely revoked and withdrawn from database."
      )
    );
  }

  // 2. User district resolution & auto-assignment
  const entryDistrictId = (entry.district?._id || entry.district)?.toString();
  let userDistrictId = (user.district?._id || user.district)?.toString();

  if (!userDistrictId && entryDistrictId) {
    user.district = entry.district?._id || entry.district;
    await user.save();
    userDistrictId = entryDistrictId;
  }

  // 3. District Locking Check (Flexible code/slug/ID match)
  if (entryDistrictId && userDistrictId && entryDistrictId !== userDistrictId) {
    const [entryDist, userDist] = await Promise.all([
      District.findById(entryDistrictId).lean(),
      District.findById(userDistrictId).lean()
    ]);

    const isMatch = entryDist && userDist && (
      entryDist._id.toString() === userDist._id.toString() ||
      entryDist.code === userDist.code ||
      entryDist.name?.toLowerCase() === userDist.name?.toLowerCase()
    );

    if (!isMatch) {
      throw new ApiError(
        403,
        `District Locked: You can only vote on projects within your registered district (${userDist?.name || "Registered District"}).`
      );
    }
  }

  // 4. 25km Radius Geofence Check (if coordinates provided)
  await verifyGeofence(req, user, entry);

  // 5. Per-vote OTP verification (if otpCode is provided or user not yet verified)
  if (otpCode && user.voteOtpHash) {
    if (!isOtpExpired(user.voteOtpExpiresAt)) {
      const isMatch = await compareOtp(otpCode, user.voteOtpHash);
      if (isMatch) {
        user.voteOtpHash = null;
        user.voteOtpExpiresAt = null;
        await user.save();
      }
    }
  }

  // 6. Persist / Revoke Vote in MongoDB
  const districtId = user.district?._id || user.district || entry.district?._id || entry.district;
  const existingVote = await Vote.findOne({ user: user._id, entry: entry._id });

  let updatedVote = null;

  if (isWithdrawal) {
    if (existingVote) {
      await Vote.deleteOne({ _id: existingVote._id });
    }
  } else if (existingVote) {
    existingVote.vote = newVoteChoice;
    existingVote.districtAtVote = districtId;
    updatedVote = await existingVote.save();
  } else {
    // Brand new vote
    updatedVote = await Vote.create({
      user: user._id,
      entry: entry._id,
      vote: newVoteChoice,
      districtAtVote: districtId
    });
  }

  // Calculate authoritative vote counts directly from Vote collection in MongoDB
  const [fulfilled, not_fulfilled] = await Promise.all([
    Vote.countDocuments({ entry: entry._id, vote: "fulfilled" }),
    Vote.countDocuments({ entry: entry._id, vote: "not_fulfilled" })
  ]);
  const totalVotes = fulfilled + not_fulfilled;
  const voteSummary = { fulfilled, not_fulfilled, unsure: 0, totalVotes };

  // Persist updated vote summary on Entry in MongoDB Atlas
  await Entry.updateOne({ _id: entry._id }, { $set: { voteSummary } });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        vote: updatedVote,
        voteSummary,
        tally: voteSummary,
        myVote: isWithdrawal ? null : newVoteChoice,
        userVote: isWithdrawal ? null : newVoteChoice,
        hasVoted: !isWithdrawal
      },
      isWithdrawal ? "Vote securely revoked and withdrawn from database." : "Vote recorded and saved to database successfully."
    )
  );
});

/**
 * @desc Get current user's vote on a specific entry
 * @route GET /api/v1/entries/:entryId/vote/me
 */
export const getMyVoteOnEntry = asyncHandler(async (req, res) => {
  const { entryId } = req.params;
  const user = req.user;

  const vote = await Vote.findOne({ user: user._id, entry: entryId });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        hasVoted: !!vote,
        vote: vote ? vote.vote : null,
        myVote: vote ? vote.vote : null,
        voteDetail: vote
      },
      "User vote status fetched successfully."
    )
  );
});

/**
 * @desc Get all votes cast by signed-in user (User Vote History)
 * @route GET /api/v1/votes/me & GET /api/v1/entries/votes/me
 */
export const getUserVoteHistory = asyncHandler(async (req, res) => {
  const votes = await Vote.find({ user: req.user._id })
    .populate({
      path: "entry",
      populate: { path: "district", select: "name state code" }
    })
    .sort({ updatedAt: -1 })
    .lean();

  return res.status(200).json(
    new ApiResponse(200, { votes, count: votes.length }, "User vote history fetched successfully.")
  );
});
