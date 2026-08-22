import { User } from "../models/User.js";
import { District } from "../models/District.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateOtp, hashOtp, compareOtp, isOtpExpired } from "../utils/Otp.js";
import { sendSmsOtp, normalizePhoneNumber } from "../utils/sms.js";
import { getClientIp, getIpRegion } from "../utils/GeoIp.js";

/**
 * @desc Request OTP for phone authentication
 * @route POST /api/v1/auth/request-otp
 */
export const requestOtp = asyncHandler(async (req, res) => {
  const { phone } = req.body;
  const { e164 } = normalizePhoneNumber(phone);
  const normalizedPhone = e164 || phone;

  let user = await User.findOne({ phone: normalizedPhone });
  if (!user) {
    user = new User({ phone: normalizedPhone });
  }

  const plainOtp = generateOtp();
  const hashedOtp = await hashOtp(plainOtp);

  const expiryMinutes = parseInt(process.env.OTP_EXPIRES_MIN || "5", 10);
  const otpExpiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  const clientIp = getClientIp(req);
  const region = await getIpRegion(clientIp);

  user.otpHash = hashedOtp;
  user.otpExpiresAt = otpExpiresAt;
  user.verificationIp = clientIp;
  user.verificationIpRegion = region;

  await user.save();

  // Send real SMS to user's phone via configured provider (Fast2SMS / Twilio / 2Factor / fallback)
  const smsResult = await sendSmsOtp(normalizedPhone, plainOtp, "login");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        phone: normalizedPhone,
        otpExpiresAt,
        smsProvider: smsResult.provider,
        // In dev mode, return plainOtp for convenience testing
        ...(process.env.NODE_ENV === "development" ? { devOtp: plainOtp } : {})
      },
      "OTP dispatched successfully to your phone number."
    )
  );
});

/**
 * @desc Verify OTP & log user in, returns JWT token
 * @route POST /api/v1/auth/verify-otp
 */
export const verifyOtp = asyncHandler(async (req, res) => {
  const { phone, otp } = req.body;
  const { e164 } = normalizePhoneNumber(phone);
  const normalizedPhone = e164 || phone;
  const deviceId = req.deviceId || req.header("x-device-id");

  const user = await User.findOne({ phone: normalizedPhone });
  if (!user || !user.otpHash) {
    throw new ApiError(400, "No active OTP request found for this phone number. Please request a new OTP.");
  }

  if (isOtpExpired(user.otpExpiresAt)) {
    throw new ApiError(400, "OTP has expired. Please request a new one.");
  }

  const isMatch = await compareOtp(otp, user.otpHash);
  if (!isMatch) {
    throw new ApiError(400, "Invalid OTP. Please check the code and try again.");
  }

  // Update login and verification state
  user.isLoggedIn = true;
  user.isVerified = true;
  user.otpHash = null;
  user.otpExpiresAt = null;
  if (deviceId) {
    user.deviceId = deviceId;
  }

  await user.save();

  const token = user.generateAccessToken();
  const populatedUser = await User.findById(user._id)
    .populate("district")
    .select("-otpHash -voteOtpHash");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: populatedUser,
        token
      },
      "OTP verified successfully. Logged in."
    )
  );
});

/**
 * @desc Logout user (sets isLoggedIn = false)
 * @route POST /api/v1/auth/logout
 */
export const logout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.isLoggedIn = false;
    await user.save();
  }

  return res.status(200).json(
    new ApiResponse(200, {}, "Logged out successfully.")
  );
});

/**
 * @desc Set self-declared primary district for voting
 * @route POST /api/v1/auth/select-district
 */
export const selectDistrict = asyncHandler(async (req, res) => {
  const { districtId } = req.body;

  const district = await District.findById(districtId);
  if (!district) {
    throw new ApiError(404, "Target district not found.");
  }

  const user = await User.findById(req.user._id);
  user.district = district._id;
  await user.save();

  const updatedUser = await User.findById(user._id)
    .populate("district")
    .select("-otpHash -voteOtpHash");

  return res.status(200).json(
    new ApiResponse(200, { user: updatedUser }, "District set successfully.")
  );
});

/**
 * @desc Get current authenticated user profile
 * @route GET /api/v1/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("district")
    .select("-otpHash -voteOtpHash");

  return res.status(200).json(
    new ApiResponse(200, { user }, "User profile fetched successfully.")
  );
});
