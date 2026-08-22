import mongoose, { Schema } from "mongoose";

const socialWorkerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      default: null,
      trim: true
    },
    organisation: {
      type: String,
      default: null,
      trim: true
    },
    experience: {
      type: String,
      default: null,
      trim: true
    },
    pastExperience: {
      type: String,
      default: null,
      trim: true
    },
    fields: [
      {
        type: String,
        trim: true,
        index: true
      }
    ],
    districts: [
      {
        type: String, // District slug or ID string
        trim: true,
        index: true
      }
    ],
    districtRefs: [
      {
        type: Schema.Types.ObjectId,
        ref: "District"
      }
    ],
    about: {
      type: String,
      default: null,
      trim: true
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

export const SocialWorker = mongoose.model("SocialWorker", socialWorkerSchema);
