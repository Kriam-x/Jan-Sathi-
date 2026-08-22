import { ScrapeJob } from "../models/ScrapeJob.js";
import { Entry } from "../models/Entry.js";
import { User } from "../models/User.js";
import { District } from "../models/District.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get list of staging scrape jobs for admin review
 * @route GET /api/v1/admin/scrape-jobs
 */
export const getScrapeJobs = asyncHandler(async (req, res) => {
  const { status = "pending" } = req.query;

  const filter = status === "all" ? {} : { status };

  const jobs = await ScrapeJob.find(filter)
    .populate("scrapedData.matchedDistrict", "name state code")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, { jobs }, "Staging scrape jobs fetched successfully.")
  );
});

/**
 * @desc Approve & publish a staged scrape item into an active Entry
 * @route POST /api/v1/admin/scrape-jobs/:jobId/approve-item/:itemId
 */
export const approveScrapeJobItem = asyncHandler(async (req, res) => {
  const { jobId, itemId } = req.params;
  const { districtId, claimedStatusOverride } = req.body;

  const job = await ScrapeJob.findById(jobId);
  if (!job) {
    throw new ApiError(404, "Scrape job not found.");
  }

  const item = job.scrapedData.id(itemId);
  if (!item) {
    throw new ApiError(404, "Target item not found in scrape job.");
  }

  if (item.status === "approved" && item.createdEntry) {
    throw new ApiError(400, "Item has already been approved and published.");
  }

  const targetDistrictId = districtId || item.matchedDistrict;
  if (!targetDistrictId) {
    throw new ApiError(
      400,
      "A valid District ID must be assigned before approving this entry."
    );
  }

  const district = await District.findById(targetDistrictId);
  if (!district) {
    throw new ApiError(404, "Assigned District not found.");
  }

  // Publish to Entry collection
  const newEntry = await Entry.create({
    district: district._id,
    title: item.parsedItem.title,
    description: item.parsedItem.description || "",
    category: item.parsedItem.category || "Infrastructure",
    budgetAmount: item.parsedItem.budgetAmount || 0,
    claimedStatus: claimedStatusOverride || item.parsedItem.claimedStatus || "unknown",
    sourceUrl: item.parsedItem.sourceUrl || "",
    sourceHash: item.sourceHash || "",
    tenderId: item.parsedItem.tenderId || "",
    officialId: item.parsedItem.officialId || "",
    datePublished: item.parsedItem.datePublished || new Date()
  });

  item.status = "approved";
  item.matchedDistrict = district._id;
  item.createdEntry = newEntry._id;
  item.flagReason = "Approved by Admin";

  // Check if all items in job are approved
  const allApproved = job.scrapedData.every((i) => i.status === "approved");
  if (allApproved) {
    job.status = "auto_approved";
  } else {
    job.status = "partially_approved";
  }

  await job.save();

  const populatedEntry = await Entry.findById(newEntry._id).populate("district", "name state code");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        entry: populatedEntry,
        jobStatus: job.status
      },
      "Scraped item approved and published as Entry."
    )
  );
});

/**
 * @desc Get list of device binding and IP verification logs for audit
 * @route GET /api/v1/admin/fraud-review
 */
export const getFraudReviewFlags = asyncHandler(async (req, res) => {
  // Aggregate users sharing deviceIds or IP anomalies
  const users = await User.find({ isVerified: true })
    .populate("district", "name code")
    .select("phone role district deviceId verificationIp verificationIpRegion createdAt")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, { auditUsers: users }, "Fraud review audit data fetched successfully.")
  );
});
