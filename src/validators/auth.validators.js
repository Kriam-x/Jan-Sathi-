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
  body("otp")
    .trim()
    .notEmpty()
    .withMessage("OTP is required")
    .isLength({ min: 4, max: 8 })
    .withMessage("OTP must be between 4 and 8 digits"),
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
  body("districtId")
    .trim()
    .notEmpty()
    .withMessage("District ID is required")
    .isMongoId()
    .withMessage("Invalid District ID format")
];
