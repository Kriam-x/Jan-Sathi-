import { body } from "express-validator";

export const requestOtpValidator = [
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .matches(/^\+?[0-9]{10,15}$/)
    .withMessage("Please enter a valid phone number (10-15 digits, e.g., 9876543210 or +919876543210)")
];

export const verifyOtpValidator = [
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required"),
  body().custom((value, { req }) => {
    const otpCode = req.body.otp || req.body.code;
    if (!otpCode || typeof otpCode !== "string" || otpCode.trim().length === 0) {
      throw new Error("OTP or code is required");
    }
    const clean = otpCode.trim();
    if (clean.length < 4 || clean.length > 8) {
      throw new Error("OTP code must be between 4 and 8 digits");
    }
    return true;
  }),
  body("lat")
    .optional()
    .isNumeric()
    .withMessage("Latitude must be a valid number"),
  body("lng")
    .optional()
    .isNumeric()
    .withMessage("Longitude must be a valid number"),
  body("latitude")
    .optional()
    .isNumeric()
    .withMessage("Latitude must be a valid number"),
  body("longitude")
    .optional()
    .isNumeric()
    .withMessage("Longitude must be a valid number")
];

export const selectDistrictValidator = [
  body().custom((value, { req }) => {
    const target = req.body.districtId || req.body.district || req.body.slug || req.body.code;
    if (!target) {
      throw new Error("District parameter (district, districtId, or slug) is required");
    }
    return true;
  })
];
