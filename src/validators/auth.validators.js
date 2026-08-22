import { body, header } from "express-validator";

export const requestOtpValidator = [
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .matches(/^\+?[1-9]\d{7,14}$/)
    .withMessage("Please enter a valid phone number (E.164 or 10-digit standard format)")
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
  header("x-device-id")
    .notEmpty()
    .withMessage("x-device-id header is required")
];

export const selectDistrictValidator = [
  body("districtId")
    .trim()
    .notEmpty()
    .withMessage("District ID is required")
    .isMongoId()
    .withMessage("Invalid District ID format")
];
