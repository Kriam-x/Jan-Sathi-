import mongoose, { Schema } from "mongoose";
import { ScrapeJobStatus, SCRAPE_JOB_STATUS_VALUES } from "../constants/index.js";

const scrapeJobItemSchema = new Schema({
  rawItem: { type: Schema.Types.Mixed },
  parsedItem: {
    title: String,
    description: String,
    category: String,
    budgetAmount: Number,
    claimedStatus: String,
    sourceUrl: String,
    tenderId: String,
    officialId: String,
    datePublished: Date
  },
  sourceHash: String,
  districtName: String,
  matchedDistrict: {
    type: Schema.Types.ObjectId,
    ref: "District",
    default: null
  },
  matchConfidence: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  flagReason: { type: String, default: "" },
  createdEntry: {
    type: Schema.Types.ObjectId,
    ref: "Entry",
    default: null
  }
});

const scrapeJobSchema = new Schema(
  {
    source: {
      type: String,
      required: true,
      trim: true
    },
    rawItemsCount: {
      type: Number,
      default: 0
    },
    processedItemsCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: SCRAPE_JOB_STATUS_VALUES,
      default: ScrapeJobStatus.PENDING,
      index: true
    },
    scrapedData: [scrapeJobItemSchema]
  },
  {
    timestamps: true
  }
);

export const ScrapeJob = mongoose.model("ScrapeJob", scrapeJobSchema);
