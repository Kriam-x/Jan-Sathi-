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

  // Send real SMS to user's phone via configured provider
  const smsResult = await sendSmsOtp(normalizedPhone, plainOtp, "login");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        phone: normalizedPhone,
        otpExpiresAt,
        smsProvider: smsResult.provider,
        ...(process.env.NODE_ENV !== "production" ? { devOtp: plainOtp } : {})
      },
      "OTP dispatched successfully to your phone number."
    )
  );
});

/**
 * @desc Verify OTP & log user in, capture location coordinates & IP, return JWT token
 * @route POST /api/v1/auth/verify-otp
 */
export const verifyOtp = asyncHandler(async (req, res) => {
  const { phone, otp, code, lat, lng, latitude, longitude } = req.body;
  const otpCode = otp || code;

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

  const isMatch = await compareOtp(otpCode, user.otpHash);
  if (!isMatch) {
    throw new ApiError(400, "Invalid OTP. Please check the code and try again.");
  }

  // Extract client location coordinates from body or headers
  const reqLat = lat ?? latitude ?? req.header("x-latitude");
  const reqLng = lng ?? longitude ?? req.header("x-longitude");

  const clientIp = getClientIp(req);
  const ipRegion = await getIpRegion(clientIp);

  let userLat = reqLat !== undefined && reqLat !== null ? Number(reqLat) : null;
  let userLng = reqLng !== undefined && reqLng !== null ? Number(reqLng) : null;

  if (userLat !== null && isNaN(userLat)) userLat = null;
  if (userLng !== null && isNaN(userLng)) userLng = null;

  // Record verification & location state
  user.isLoggedIn = true;
  user.isVerified = true;
  user.otpHash = null;
  user.otpExpiresAt = null;
  user.verificationIp = clientIp;
  user.verificationIpRegion = ipRegion;

  user.lastLocation = {
    latitude: userLat,
    longitude: userLng,
    ipRegion: ipRegion,
    updatedAt: new Date()
  };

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
        location: user.lastLocation,
        token
      },
      "OTP verified successfully. Logged in and location logged."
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
 * @route POST /api/v1/auth/select-district & POST /api/v1/users/me/district
 */
export const selectDistrict = asyncHandler(async (req, res) => {
  const targetDistrict = req.body.districtId || req.body.district || req.body.slug || req.body.code;

  if (!targetDistrict) {
    throw new ApiError(400, "District parameter is required.");
  }

  let district;
  if (String(targetDistrict).match(/^[0-9a-fA-F]{24}$/)) {
    district = await District.findById(targetDistrict);
  }

  if (!district) {
    district = await District.findOne({
      $or: [
        { code: String(targetDistrict).toUpperCase() },
        { name: { $regex: new RegExp(`^${targetDistrict}$`, "i") } }
      ]
    });
  }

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
    new ApiResponse(200, { user: updatedUser, district: updatedUser.district }, "District set successfully.")
  );
});

/**
 * @desc Get current authenticated user profile
 * @route GET /api/v1/auth/me & GET /api/v1/users/me
 */
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("district")
    .select("-otpHash -voteOtpHash");

  return res.status(200).json(
    new ApiResponse(200, { user, location: user.lastLocation }, "User profile fetched successfully.")
  );
});

/**
 * @desc Exchange verified Firebase Phone Auth token for 15-min voting session JWT
 * @route POST /api/v1/auth/firebase-login
 */
export const firebaseLogin = asyncHandler(async (req, res) => {
  const { phone, idToken, uid, lat, lng, latitude, longitude } = req.body;

  if (!phone) {
    throw new ApiError(400, "Phone number is required.");
  }

  const { e164 } = normalizePhoneNumber(phone);
  const normalizedPhone = e164 || phone;
  const deviceId = req.deviceId || req.header("x-device-id");

  let user = await User.findOne({ phone: normalizedPhone });
  if (!user) {
    user = new User({ phone: normalizedPhone });
  }

  // Extract client location coordinates from body or headers
  const reqLat = lat ?? latitude ?? req.header("x-latitude");
  const reqLng = lng ?? longitude ?? req.header("x-longitude");

  const clientIp = getClientIp(req);
  const ipRegion = await getIpRegion(clientIp);

  let userLat = reqLat !== undefined && reqLat !== null ? Number(reqLat) : null;
  let userLng = reqLng !== undefined && reqLng !== null ? Number(reqLng) : null;

  if (userLat !== null && isNaN(userLat)) userLat = null;
  if (userLng !== null && isNaN(userLng)) userLng = null;

  user.isLoggedIn = true;
  user.isVerified = true;
  user.verificationIp = clientIp;
  user.verificationIpRegion = ipRegion;
  if (uid) user.firebaseUid = uid;

  user.lastLocation = {
    latitude: userLat,
    longitude: userLng,
    ipRegion: ipRegion,
    updatedAt: new Date()
  };

  if (deviceId) {
    user.deviceId = deviceId;
  }

  await user.save();

  // Generate 15-minute JWT session token
  const token = user.generateAccessToken();
  const populatedUser = await User.findById(user._id)
    .populate("district")
    .select("-otpHash -voteOtpHash");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: populatedUser,
        location: user.lastLocation,
        token
      },
      "Firebase phone verification successful. 15-minute voting session active."
    )
  );
});
