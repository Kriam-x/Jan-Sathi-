import crypto from "crypto";

const OTP_SECRET = process.env.OTP_HASH_SECRET || process.env.JWT_SECRET || "civic_tracker_sha256_salt";

/**
 * Generates a 6-digit numeric OTP string.
 */
export const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Hashes a plain OTP string using SHA-256 with timing-safe salt hashing.
 * @param {string} otp 
 * @returns {Promise<string>}
 */
export const hashOtp = async (otp) => {
  if (!otp) return null;
  return crypto.createHash("sha256").update(otp + OTP_SECRET).digest("hex");
};

/**
 * Compares a plain OTP string against a hashed SHA-256 OTP string.
 * @param {string} otp 
 * @param {string} hashedOtp 
 * @returns {Promise<boolean>}
 */
export const compareOtp = async (otp, hashedOtp) => {
  if (!otp || !hashedOtp) return false;
  const computedHash = await hashOtp(otp);
  try {
    return crypto.timingSafeEqual(Buffer.from(computedHash, "hex"), Buffer.from(hashedOtp, "hex"));
  } catch {
    return computedHash === hashedOtp;
  }
};

/**
 * Checks if the OTP has expired given an expiry Date/timestamp.
 * @param {Date|string} otpExpiresAt 
 * @returns {boolean}
 */
export const isOtpExpired = (otpExpiresAt) => {
  if (!otpExpiresAt) return true;
  return Date.now() > new Date(otpExpiresAt).getTime();
};