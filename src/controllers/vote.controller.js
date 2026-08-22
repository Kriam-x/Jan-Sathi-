import { Vote } from "../models/Vote.js";
import { Entry } from "../models/Entry.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateOtp, hashOtp, compareOtp, isOtpExpired } from "../utils/Otp.js";
import { sendSmsOtp } from "../utils/sms.js";

/**
 * @desc Request OTP for voting re-verification on an entry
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

  // 4. Generate voting OTP
  const plainOtp = generateOtp();
  const hashedOtp = await hashOtp(plainOtp);

  const expiryMinutes = parseInt(process.env.OTP_EXPIRES_MIN || "5", 10);
  const voteOtpExpiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  user.voteOtpHash = hashedOtp;
  user.voteOtpExpiresAt = voteOtpExpiresAt;
  await user.save();

  // 5. Send real SMS OTP to user's registered phone
  const smsResult = await sendSmsOtp(user.phone, plainOtp, "vote");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        phone: user.phone,
        entryId: entry._id,
        voteOtpExpiresAt,
        smsProvider: smsResult.provider,
        ...(process.env.NODE_ENV === "development" ? { devOtp: plainOtp } : {})
      },
      "Voting verification OTP dispatched to your registered phone number."
    )
  );
});

/**
 * @desc Cast or update a vote on a specific entry with mandatory OTP re-verification
 * @route POST /api/v1/entries/:entryId/vote
 */
export const castVote = asyncHandler(async (req, res) => {
  const { entryId } = req.params;
  const { vote: newVoteChoice, otp } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(401, "User not found.");
  }

  // 1. User district gate check
  if (!user.district) {
    throw new ApiError(
      403,
      "District required: You must select a primary district before casting a vote."
    );
  }

  // 2. Fetch entry
  const entry = await Entry.findById(entryId);
  if (!entry) {
    throw new ApiError(404, "Entry not found.");
  }

  // 3. District Locking Rule
  const entryDistrictId = (entry.district._id || entry.district).toString();
  const userDistrictId = (user.district._id || user.district).toString();

  if (entryDistrictId !== userDistrictId) {
    throw new ApiError(
      403,
      "District Locked: You can only vote on projects within your registered district."
    );
  }

  // 4. MANDATORY PER-VOTE OTP RE-VERIFICATION
  if (!user.voteOtpHash || !user.voteOtpExpiresAt) {
    throw new ApiError(
      400,
      "Voting OTP required: Please request an OTP before submitting your vote."
    );
  }

  if (isOtpExpired(user.voteOtpExpiresAt)) {
    throw new ApiError(
      400,
      "Voting OTP has expired. Please request a new vote verification OTP."
    );
  }

  const isMatch = await compareOtp(otp, user.voteOtpHash);
  if (!isMatch) {
    throw new ApiError(
      400,
      "Invalid voting OTP. Please check the code received on your phone and try again."
    );
  }

  // Clear vote OTP after successful verification so each vote requires a fresh OTP
  user.voteOtpHash = null;
  user.voteOtpExpiresAt = null;
  await user.save();

  // 5. Check existing vote for unique compound index (user, entry)
  const existingVote = await Vote.findOne({ user: user._id, entry: entry._id });

  let updatedVote;
  const voteSummary = entry.voteSummary || { fulfilled: 0, not_fulfilled: 0, unsure: 0, totalVotes: 0 };

  if (existingVote) {
    const oldVoteChoice = existingVote.vote;

    if (oldVoteChoice !== newVoteChoice) {
      // Adjust counters for changed vote choice
      if (voteSummary[oldVoteChoice] > 0) {
        voteSummary[oldVoteChoice] -= 1;
      }
      voteSummary[newVoteChoice] = (voteSummary[newVoteChoice] || 0) + 1;

      existingVote.vote = newVoteChoice;
      existingVote.districtAtVote = user.district; // Audit snapshot update
      updatedVote = await existingVote.save();
    } else {
      updatedVote = existingVote;
    }
  } else {
    // Brand new vote
    updatedVote = await Vote.create({
      user: user._id,
      entry: entry._id,
      vote: newVoteChoice,
      districtAtVote: user.district // Audit snapshot required
    });

    voteSummary[newVoteChoice] = (voteSummary[newVoteChoice] || 0) + 1;
    voteSummary.totalVotes = (voteSummary.totalVotes || 0) + 1;
  }

  // Persist updated vote summary on Entry
  entry.voteSummary = voteSummary;
  await entry.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        vote: updatedVote,
        voteSummary: entry.voteSummary
      },
      "Vote verified via OTP and recorded successfully."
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
        voteDetail: vote
      },
      "User vote status fetched successfully."
    )
  );
});
