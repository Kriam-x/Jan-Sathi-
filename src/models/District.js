import mongoose, { Schema } from "mongoose";

const districtSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [78.0322, 30.3165]
      }
    },
    geometry: {
      type: {
        type: String,
        enum: ["Polygon", "MultiPolygon"],
        default: "Polygon"
      },
      coordinates: {
        type: Schema.Types.Mixed,
        default: []
      }
    },
    stats: {
      totalEntries: { type: Number, default: 0 },
      totalBudget: { type: Number, default: 0 },
      statusCounts: {
        not_started: { type: Number, default: 0 },
        ongoing: { type: Number, default: 0 },
        delayed: { type: Number, default: 0 },
        completed: { type: Number, default: 0 },
        unknown: { type: Number, default: 0 }
      }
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

export const District = mongoose.model("District", districtSchema);
