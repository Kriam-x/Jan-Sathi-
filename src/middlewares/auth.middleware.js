import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/User.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request. Missing access token.");
  }

  try {
    const decodedToken = jwt.verify(
      token,
      process.env.JWT_SECRET || "default_secret_key_change_in_production"
    );

    const user = await User.findById(decodedToken?._id).select("-otpHash");

    if (!user) {
      throw new ApiError(401, "Invalid access token. User not found.");
    }

    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid access token.");
  }
});

export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return next();
  }

  try {
    const decodedToken = jwt.verify(
      token,
      process.env.JWT_SECRET || "default_secret_key_change_in_production"
    );
    const user = await User.findById(decodedToken?._id).select("-otpHash");
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid token in optional auth
  }
  next();
});
