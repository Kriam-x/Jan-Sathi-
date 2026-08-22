import mongoose, { Schema } from "mongoose";
import { ClaimedStatus, CLAIMED_STATUS_VALUES, EntryStatus, ENTRY_STATUS_VALUES } from "../constants/index.js";

const entrySchema = new Schema(
  {
    district: {
      type: Schema.Types.ObjectId,
      ref: "District",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    category: {
      type: String,
      trim: true,
      default: "Infrastructure",
      index: true
    },
    subCategory: {
      type: String,
      trim: true,
      default: "general",
      index: true
    },
    sourceType: {
      type: String,
      trim: true,
      default: "tender",
      index: true
    },
    budgetAmount: {
      type: Number,
      default: 0
    },
    claimedStatus: {
      type: String,
      enum: CLAIMED_STATUS_VALUES,
      default: ClaimedStatus.UNKNOWN,
      index: true
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: ""
    },
    sourceHash: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    },
    tenderId: {
      type: String,
      trim: true,
      default: ""
    },
    officialId: {
      type: String,
      trim: true,
      default: ""
    },
    datePublished: {
      type: Date,
      default: Date.now,
      index: true
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0]
      }
    },
    voteSummary: {
      fulfilled: { type: Number, default: 0 },
      not_fulfilled: { type: Number, default: 0 },
      unsure: { type: Number, default: 0 },
      totalVotes: { type: Number, default: 0 }
    },
    status: {
      type: String,
      enum: ENTRY_STATUS_VALUES,
      default: EntryStatus.PUBLISHED,
      index: true
    }
  },
  {
    timestamps: true
  }
);

export const Entry = mongoose.model("Entry", entrySchema);
