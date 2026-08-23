import mongoose from "mongoose";
import { Entry } from "../models/Entry.js";
import { Vote } from "../models/Vote.js";
import { District } from "../models/District.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";


/**
 * Helper to compute Date filter boundaries from timeframe preset or custom dates
 */
const getDateFilter = (startDate, endDate, timeframe) => {
  const dateFilter = {};
  const now = new Date();

  if (timeframe) {
    let fromDate = new Date();
    switch (timeframe) {
      case "today":
        fromDate.setHours(0, 0, 0, 0);
        break;
      case "this_week": {
        const day = fromDate.getDay();
        const diff = fromDate.getDate() - day + (day === 0 ? -6 : 1); // Monday
        fromDate = new Date(fromDate.setDate(diff));
        fromDate.setHours(0, 0, 0, 0);
        break;
      }
      case "this_month":
        fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "this_year":
        fromDate = new Date(now.getFullYear(), 0, 1);
        break;
      case "past_7_days":
        fromDate.setDate(now.getDate() - 7);
        break;
      case "past_30_days":
        fromDate.setDate(now.getDate() - 30);
        break;
      case "past_365_days":
        fromDate.setDate(now.getDate() - 365);
        break;
    }
    dateFilter.$gte = fromDate;
  }

  if (startDate) {
    dateFilter.$gte = new Date(startDate);
  }

  if (endDate) {
    const end = new Date(endDate);
    if (end.getHours() === 0 && end.getMinutes() === 0) {
      end.setHours(23, 59, 59, 999);
    }
    dateFilter.$lte = end;
  }

  return Object.keys(dateFilter).length > 0 ? dateFilter : null;
};

/**
 * @desc Get dynamic filter metadata directly from MongoDB data
 * @route GET /api/v1/entries/filters
 */
export const getAvailableFilters = asyncHandler(async (req, res) => {
  const [categories, subCategories, sourceTypes, claimedStatuses, districts] = await Promise.all([
    Entry.distinct("category", { status: "published" }),
    Entry.distinct("subCategory", { status: "published" }),
    Entry.distinct("sourceType", { status: "published" }),
    Entry.distinct("claimedStatus", { status: "published" }),
    District.find({}, "name state code").sort({ name: 1 }).lean()
  ]);

  const mappedDistricts = districts.map((d) => ({
    ...d,
    slug: d.code ? d.code.toLowerCase() : d.name.toLowerCase().replace(/\s+/g, "-"),
    id: d._id
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        categories: categories.filter(Boolean).sort(),
        subCategories: subCategories.filter(Boolean).sort(),
        sourceTypes: sourceTypes.filter(Boolean).sort(),
        claimedStatuses: claimedStatuses.filter(Boolean).sort(),
        districts: mappedDistricts,
        timeframeOptions: [
          { label: "Today", value: "today" },
          { label: "This Week", value: "this_week" },
          { label: "This Month", value: "this_month" },
          { label: "This Year", value: "this_year" },
          { label: "Past 7 Days", value: "past_7_days" },
          { label: "Past 30 Days", value: "past_30_days" },
          { label: "Past 365 Days", value: "past_365_days" }
        ]
      },
      "Dynamic database filter options fetched successfully."
    )
  );
});

/**
 * @desc Get list of entries with advanced field/category/subCategory filtering, date range, search, and pagination
 * @route GET /api/v1/entries
 */
export const getEntries = asyncHandler(async (req, res) => {
  const {
    district,
    claimedStatus,
    category,
    subCategory,
    sourceType,
    startDate,
    endDate,
    timeframe,
    search,
    status = "published",
    sortBy = "datePublished",
    sortOrder = "desc",
    page = 1,
    limit = 10
  } = req.query;

  const filter = { status };

  if (district) {
    if (String(district).match(/^[0-9a-fA-F]{24}$/)) {
      filter.district = district;
    } else {
      const cleanName = String(district).replace(/-/g, " ");
      const distObj = await District.findOne({
        $or: [
          { code: String(district).toUpperCase() },
          { code: `DL-${String(district).replace(/^dl-/i, "").toUpperCase()}` },
          { name: { $regex: new RegExp(cleanName, "i") } },
          { name: { $regex: new RegExp(String(district).replace(/-/g, ".*"), "i") } }
        ]
      });
      if (distObj) {
        filter.district = distObj._id;
      }
    }
  }

  if (claimedStatus) {
    filter.claimedStatus = claimedStatus;
  }

  if (category) {
    filter.category = { $regex: new RegExp(`^${category}$`, "i") };
  }

  if (subCategory) {
    filter.subCategory = { $regex: new RegExp(`^${subCategory}$`, "i") };
  }

  if (sourceType) {
    filter.sourceType = sourceType;
  }

  // Handle Date range / timeframe filtering
  const dateFilter = getDateFilter(startDate, endDate, timeframe);
  if (dateFilter) {
    filter.datePublished = dateFilter;
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { tenderId: { $regex: search, $options: "i" } },
      { officialId: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
      { subCategory: { $regex: search, $options: "i" } },
      { sourceType: { $regex: search, $options: "i" } }
    ];
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  // Compute sorting map
  const sortMap = {};
  let sortDirection = sortOrder === "asc" || sortOrder === "1" ? 1 : -1;
  let actualSortBy = sortBy === "totalVotes" ? "voteSummary.totalVotes" : sortBy;

  if (req.query.sort === "oldest") {
    actualSortBy = "datePublished";
    sortDirection = 1;
  } else if (req.query.sort === "newest") {
    actualSortBy = "datePublished";
    sortDirection = -1;
  }

  sortMap[actualSortBy] = sortDirection;

  const [rawEntries, totalEntries] = await Promise.all([
    Entry.find(filter)
      .populate("district", "name state code")
      .sort(sortMap)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Entry.countDocuments(filter)
  ]);

  // If user is authenticated, batch query user's votes for these entries
  let userVotesMap = {};
  const entryIds = rawEntries.map((e) => e._id);

  if (req.user && entryIds.length > 0) {
    const votes = await Vote.find({ user: req.user._id, entry: { $in: entryIds } }).lean();
    votes.forEach((v) => {
      userVotesMap[v.entry.toString()] = v.vote;
    });
  }

  // Batch aggregate authoritative live votes directly from Vote collection in MongoDB Atlas
  const voteCounts = entryIds.length > 0 ? await Vote.aggregate([
    { $match: { entry: { $in: entryIds } } },
    { $group: { _id: { entry: "$entry", vote: "$vote" }, count: { $sum: 1 } } }
  ]) : [];

  const entryVoteSummaryMap = {};
  voteCounts.forEach((item) => {
    const eId = item._id.entry.toString();
    const vChoice = item._id.vote;
    if (!entryVoteSummaryMap[eId]) {
      entryVoteSummaryMap[eId] = { fulfilled: 0, not_fulfilled: 0, unsure: 0, totalVotes: 0 };
    }
    if (vChoice === "fulfilled" || vChoice === "not_fulfilled") {
      entryVoteSummaryMap[eId][vChoice] = item.count;
    }
    entryVoteSummaryMap[eId].totalVotes += item.count;
  });

  // Map userVote status onto entry items with frontend compatibility fields
  const entries = rawEntries.map((entry) => {
    const userVoteChoice = userVotesMap[entry._id.toString()] || null;
    const distName = entry.district?.name || "New Delhi";
    const distSlug = entry.district?.code ? entry.district.code.toLowerCase() : "dl-new-delhi";
    const voteSummary = entryVoteSummaryMap[entry._id.toString()] || { fulfilled: 0, not_fulfilled: 0, unsure: 0, totalVotes: 0 };
    return {
      ...entry,
      id: entry._id.toString(),
      summary: entry.description,
      districtName: distName,
      districtSlug: distSlug,
      district: distName,
      promisedAt: entry.datePublished || entry.createdAt,
      hasVoted: Boolean(userVoteChoice),
      userVote: userVoteChoice,
      myVote: userVoteChoice,
      voteSummary,
      tally: voteSummary,
      totalVotes: voteSummary.totalVotes
    };
  });

  const totalPages = Math.ceil(totalEntries / limitNum) || 1;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        entries,
        page: pageNum,
        limit: limitNum,
        totalEntries,
        totalPages,
        filtersApplied: {
          category: category || null,
          subCategory: subCategory || null,
          sourceType: sourceType || null,
          timeframe: timeframe || null,
          startDate: startDate || null,
          endDate: endDate || null,
          district: district || null,
          claimedStatus: claimedStatus || null,
          search: search || null
        }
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

  let query = {};
  if (mongoose.isValidObjectId(id)) {
    query = { _id: id };
  } else {
    query = { $or: [{ tenderId: id }, { _id: null }] };
  }

  const entry = await Entry.findOne(query).populate("district", "name state code").lean();
  if (!entry) {
    throw new ApiError(404, "Entry not found.");
  }

  let userVote = null;
  let canVote = true;
  let lockReason = null;

  if (req.user) {
    const existingVote = await Vote.findOne({ user: req.user._id, entry: entry._id });
    if (existingVote) {
      userVote = existingVote.vote;
    }

    if (req.user.district && entry.district) {
      const userDistId = (req.user.district._id || req.user.district).toString();
      const entryDistId = (entry.district._id || entry.district).toString();
      
      if (userDistId !== entryDistId) {
        const userDist = await District.findById(userDistId).lean();
        const entryDist = entry.district._id ? entry.district : await District.findById(entryDistId).lean();
        const isMatch = userDist && entryDist && (
          userDist._id.toString() === entryDist._id.toString() ||
          userDist.code === entryDist.code ||
          userDist.name?.toLowerCase() === entryDist.name?.toLowerCase()
        );
        if (!isMatch) {
          canVote = false;
          lockReason = `District Locked: You can only vote on projects within your registered district (${userDist?.name || "Registered District"}).`;
        }
      }
    }
  } else {
    canVote = false;
    lockReason = "Authentication required to cast a vote.";
  }

  const distName = entry.district?.name || "New Delhi";
  const distSlug = entry.district?.code ? entry.district.code.toLowerCase() : "dl-new-delhi";

  // Compute live vote counts directly from Vote collection in MongoDB Atlas
  const [fulfilledCount, notFulfilledCount] = await Promise.all([
    Vote.countDocuments({ entry: entry._id, vote: "fulfilled" }),
    Vote.countDocuments({ entry: entry._id, vote: "not_fulfilled" })
  ]);
  const liveTotal = fulfilledCount + notFulfilledCount;
  const voteSummary = {
    fulfilled: fulfilledCount,
    not_fulfilled: notFulfilledCount,
    unsure: 0,
    totalVotes: liveTotal
  };

  const mappedEntry = {
    ...entry,
    id: entry._id.toString(),
    summary: entry.description,
    detail: entry.description,
    districtName: distName,
    districtSlug: distSlug,
    district: distName,
    promisedAt: entry.datePublished || entry.createdAt,
    hasVoted: !!userVote,
    userVote,
    myVote: userVote,
    canVote,
    lockReason,
    voteSummary,
    tally: voteSummary,
    totalVotes: liveTotal
  };

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...mappedEntry,
        entry: mappedEntry,
        userVote,
        myVote: userVote,
        hasVoted: !!userVote,
        canVote,
        lockReason,
        voteSummary,
        tally: voteSummary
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
    subCategory,
    sourceType,
    budgetAmount,
    claimedStatus,
    sourceUrl,
    tenderId,
    officialId,
    datePublished,
    location
  } = req.body;

  let targetDistrictId = district;
  if (district && !String(district).match(/^[0-9a-fA-F]{24}$/)) {
    const distObj = await District.findOne({
      $or: [
        { code: String(district).toUpperCase() },
        { name: { $regex: new RegExp(`^${district}$`, "i") } }
      ]
    });
    if (distObj) targetDistrictId = distObj._id;
  }

  const entry = await Entry.create({
    district: targetDistrictId,
    title,
    description: description || "",
    category: category || "Infrastructure",
    subCategory: subCategory || "general",
    sourceType: sourceType || "tender",
    budgetAmount: Number(budgetAmount) || 0,
    claimedStatus: claimedStatus || "unknown",
    sourceUrl: sourceUrl || "",
    tenderId: tenderId || "",
    officialId: officialId || "",
    datePublished: datePublished ? new Date(datePublished) : new Date(),
    location: location || { type: "Point", coordinates: [0, 0] }
  });

  const populatedEntry = await Entry.findById(entry._id).populate("district", "name state code");

  return res.status(201).json(
    new ApiResponse(201, { entry: populatedEntry }, "Entry created successfully.")
  );
});
