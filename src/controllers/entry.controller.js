import { Entry } from "../models/Entry.js";
import { Vote } from "../models/Vote.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get list of entries with filtering, search, and pagination
 * @route GET /api/v1/entries
 */
export const getEntries = asyncHandler(async (req, res) => {
  const { district, claimedStatus, category, search, status = "published", page = 1, limit = 10 } = req.query;

  const filter = { status };

  if (district) {
    filter.district = district;
  }

  if (claimedStatus) {
    filter.claimedStatus = claimedStatus;
  }

  if (category) {
    filter.category = category;
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { tenderId: { $regex: search, $options: "i" } }
    ];
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const [entries, totalEntries] = await Promise.all([
    Entry.find(filter)
      .populate("district", "name state code")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Entry.countDocuments(filter)
  ]);

  const totalPages = Math.ceil(totalEntries / limitNum) || 1;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        entries,
        page: pageNum,
        limit: limitNum,
        totalEntries,
        totalPages
      },
      "Entries fetched successfully."
    )
  );
});

/**
 * @desc Get single entry detail and user's vote if authenticated
 * @route GET /api/v1/entries/:id
 */
export const getEntryById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const entry = await Entry.findById(id).populate("district", "name state code");
  if (!entry) {
    throw new ApiError(404, "Entry not found.");
  }

  let userVote = null;
  if (req.user) {
    userVote = await Vote.findOne({ user: req.user._id, entry: id });
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        entry,
        userVote: userVote ? userVote.vote : null
      },
      "Entry details fetched successfully."
    )
  );
});

/**
 * @desc Create new entry manually (Admin)
 * @route POST /api/v1/entries
 */
export const createEntry = asyncHandler(async (req, res) => {
  const {
    district,
    title,
    description,
    category,
    budgetAmount,
    claimedStatus,
    sourceUrl,
    tenderId,
    officialId,
    location
  } = req.body;

  const entry = await Entry.create({
    district,
    title,
    description: description || "",
    category: category || "Infrastructure",
    budgetAmount: Number(budgetAmount) || 0,
    claimedStatus: claimedStatus || "unknown",
    sourceUrl: sourceUrl || "",
    tenderId: tenderId || "",
    officialId: officialId || "",
    location: location || { type: "Point", coordinates: [0, 0] }
  });

  const populatedEntry = await Entry.findById(entry._id).populate("district", "name state code");

  return res.status(201).json(
    new ApiResponse(201, { entry: populatedEntry }, "Entry created successfully.")
  );
});
