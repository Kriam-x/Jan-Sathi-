import mongoose, { Schema } from "mongoose";
import { VoteType, VOTE_TYPE_VALUES } from "../constants/index.js";

const voteSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    entry: {
      type: Schema.Types.ObjectId,
      ref: "Entry",
      required: true,
      index: true
    },
    vote: {
      type: String,
      enum: VOTE_TYPE_VALUES,
      required: true
    },
    districtAtVote: {
      type: Schema.Types.ObjectId,
      ref: "District",
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Enforce single vote per person per entry mechanism
voteSchema.index({ user: 1, entry: 1 }, { unique: true });

export const Vote = mongoose.model("Vote", voteSchema);
