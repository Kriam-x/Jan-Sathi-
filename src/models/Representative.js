import mongoose, { Schema } from "mongoose";

const representativeSchema = new Schema(
  {
    district: {
      type: Schema.Types.ObjectId,
      ref: "District",
      required: true,
      index: true
    },
    districtSlug: {
      type: String,
      trim: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    designation: {
      type: String,
      required: true,
      trim: true
    },
    party: {
      type: String,
      default: null,
      trim: true
    },
    office: {
      type: String,
      default: "",
      trim: true
    },
    phone: {
      type: String,
      default: "",
      trim: true
    },
    email: {
      type: String,
      default: "",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export const Representative = mongoose.model("Representative", representativeSchema);
