import { Vote } from "../models/Vote.js";
import { Entry } from "../models/Entry.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Cast or update a vote on a specific entry (District-Locked)
 * @route POST /api/v1/entries/:entryId/vote
 */
export const castVote = asyncHandler(async (req, res) => {
  const { entryId } = req.params;
  const { vote: newVoteChoice } = req.body;
  const user = req.user;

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

  // 3. District Locking Rule - STRICT CHECK BEFORE TOUCHING VOTE COLLECTION
  const entryDistrictId = (entry.district._id || entry.district).toString();
  const userDistrictId = (user.district._id || user.district).toString();

  if (entryDistrictId !== userDistrictId) {
    throw new ApiError(
      403,
      "District Locked: You can only vote on projects within your registered district."
    );
  }

  // 4. Check existing vote for unique compound index (user, entry)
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
      "Vote processed successfully."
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
