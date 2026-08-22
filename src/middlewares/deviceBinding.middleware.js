import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/User.js";

/**
 * Validates x-device-id header during OTP verification.
 * Binds deviceId on first login; rejects with 409 Conflict if same deviceId belongs to a different user.
 * Note: Fraud speed-bump heuristic.
 */
export const validateDeviceBinding = asyncHandler(async (req, res, next) => {
  const deviceId = req.header("x-device-id");
  const { phone } = req.body;

  if (!deviceId) {
    throw new ApiError(400, "Missing x-device-id header.");
  }

  if (!phone) {
    throw new ApiError(400, "Missing phone number in request body.");
  }

  // Check if this deviceId is already bound to another registered user with a different phone number
  const existingDeviceUser = await User.findOne({ deviceId });

  if (existingDeviceUser && existingDeviceUser.phone !== phone) {
    throw new ApiError(
      409,
      "Device conflict: This device is already associated with another registered phone number."
    );
  }

  req.deviceId = deviceId;
  next();
});
