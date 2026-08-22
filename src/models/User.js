import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import { UserRole, USER_ROLE_VALUES } from "../constants/index.js";

const userSchema = new Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    isLoggedIn: {
      type: Boolean,
      default: false,
      index: true
    },
    otpHash: {
      type: String,
      default: null
    },
    otpExpiresAt: {
      type: Date,
      default: null
    },
    voteOtpHash: {
      type: String,
      default: null
    },
    voteOtpExpiresAt: {
      type: Date,
      default: null
    },
    role: {
      type: String,
      enum: USER_ROLE_VALUES,
      default: UserRole.CITIZEN
    },
    district: {
      type: Schema.Types.ObjectId,
      ref: "District",
      default: null
    },
    deviceId: {
      type: String,
      default: null,
      index: true
    },
    verificationIp: {
      type: String,
      default: null
    },
    verificationIpRegion: {
      type: String,
      default: null
    },
    lastLocation: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      ipRegion: { type: String, default: null },
      updatedAt: { type: Date, default: null }
    },
    isVerified: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      phone: this.phone,
      role: this.role,
      district: this.district
    },
    process.env.JWT_SECRET || "default_secret_key_change_in_production",
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    }
  );
};

export const User = mongoose.model("User", userSchema);
