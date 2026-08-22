import { body, param } from "express-validator";
import { VOTE_TYPE_VALUES } from "../constants/index.js";

export const requestVoteOtpValidator = [
  param("entryId")
    .isMongoId()
    .withMessage("Invalid Entry ID format"),
  body("lat")
    .optional()
    .isNumeric()
    .withMessage("Latitude must be a valid number"),
  body("lng")
    .optional()
    .isNumeric()
    .withMessage("Longitude must be a valid number")
];

export const voteOnEntryValidator = [
  param("entryId")
    .isMongoId()
    .withMessage("Invalid Entry ID format"),
  body().custom((value, { req }) => {
    const voteChoice = req.body.vote || req.body.choice;
    if (!voteChoice || !VOTE_TYPE_VALUES.includes(voteChoice)) {
      throw new Error(`Vote selection (vote or choice) must be one of: ${VOTE_TYPE_VALUES.join(", ")}`);
    }
    const rawOtp = req.body.otp ?? req.body.otpCode;
    if (rawOtp === undefined || rawOtp === null) {
      throw new Error("Voting OTP (otp or otpCode) is required");
    }
    const clean = String(rawOtp).trim();
    if (clean.length < 4 || clean.length > 8) {
      throw new Error("Voting OTP must be 4-8 digits");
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
    .withMessage("Longitude must be a valid number")
];

export const getMyVoteValidator = [
  param("entryId")
    .isMongoId()
    .withMessage("Invalid Entry ID format")
];
