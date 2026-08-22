import { ScrapeJob } from "../models/ScrapeJob.js";
import { District } from "../models/District.js";
import { Entry } from "../models/Entry.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * @desc Receive scraped dataset batch from scraper service (Protected by x-scraper-key)
 * @route POST /api/v1/scrape/jobs
 */
export const pushScrapeJob = asyncHandler(async (req, res) => {
  const { source, items } = req.body;

  if (!source || !Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "Payload must include source name and non-empty items array.");
  }

  const stagedItems = [];
  let autoApprovedCount = 0;

  for (const item of items) {
    let matchedDistrict = null;
    let confidence = 0.0;
    let flagReason = "";
    let itemStatus = "pending";
    let createdEntryId = null;

    // District resolution heuristic
    if (item.districtName && typeof item.districtName === "string") {
      const escapedName = item.districtName.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const districtDoc = await District.findOne({
        $or: [
          { name: { $regex: new RegExp(`^${escapedName}$`, "i") } },
          { code: item.districtName.trim().toUpperCase() }
        ]
      });
      if (districtDoc) {
        matchedDistrict = districtDoc._id;
        confidence = 0.9;
      } else {
        flagReason = `District name '${item.districtName}' could not be matched.`;
      }
    } else {
      flagReason = "Missing district name in scraped payload.";
    }

    if (item.claimedStatus === "unknown") {
      flagReason += (flagReason ? " | " : "") + "Unmapped claimedStatus flagged for admin review.";
    }

    // Check for duplicate sourceHash in existing Entries
    if (item.sourceHash) {
      const existingEntry = await Entry.findOne({ sourceHash: item.sourceHash });
      if (existingEntry) {
        flagReason += (flagReason ? " | " : "") + "Duplicate sourceHash detected.";
        confidence = 0.0;
      }
    }

    // High confidence unambiguous fast-track check (Approach B gate)
    const canFastTrack = matchedDistrict && item.claimedStatus !== "unknown" && confidence >= 0.8 && !flagReason;

    if (canFastTrack) {
      const newEntry = await Entry.create({
        district: matchedDistrict,
        title: item.title,
        description: item.description || "",
        category: item.category || "Infrastructure",
        budgetAmount: Number(item.budgetAmount) || 0,
        claimedStatus: item.claimedStatus || "unknown",
        sourceUrl: item.sourceUrl || "",
        sourceHash: item.sourceHash,
        tenderId: item.tenderId || "",
        officialId: item.officialId || "",
        datePublished: item.datePublished || new Date(),
        location: item.location || { type: "Point", coordinates: [0, 0] }
      });
      itemStatus = "approved";
      createdEntryId = newEntry._id;
      autoApprovedCount += 1;
    }

    stagedItems.push({
      rawItem: item.rawItem || item,
      parsedItem: {
        title: item.title,
        description: item.description || "",
        category: item.category || "Infrastructure",
        budgetAmount: Number(item.budgetAmount) || 0,
        claimedStatus: item.claimedStatus || "unknown",
        sourceUrl: item.sourceUrl || "",
        tenderId: item.tenderId || "",
        officialId: item.officialId || "",
        datePublished: item.datePublished || new Date()
      },
      sourceHash: item.sourceHash || "",
      districtName: item.districtName || "",
      matchedDistrict,
      matchConfidence: confidence,
      status: itemStatus,
      flagReason: flagReason || "Awaiting admin confirmation",
      createdEntry: createdEntryId
    });
  }

  let jobStatus = "pending";
  if (autoApprovedCount === items.length) {
    jobStatus = "auto_approved";
  } else if (autoApprovedCount > 0) {
    jobStatus = "partially_approved";
  }

  const scrapeJob = await ScrapeJob.create({
    source,
    rawItemsCount: items.length,
    processedItemsCount: items.length,
    status: jobStatus,
    scrapedData: stagedItems
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        jobId: scrapeJob._id,
        status: scrapeJob.status,
        totalItems: items.length,
        autoApprovedCount,
        pendingReviewCount: items.length - autoApprovedCount
      },
      "Scrape job processed into staging queue."
    )
  );
});
