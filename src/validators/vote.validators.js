import { body, param } from "express-validator";
import { VOTE_TYPE_VALUES } from "../constants/index.js";

export const requestVoteOtpValidator = [
  param("entryId")
    .notEmpty()
    .withMessage("Entry ID is required"),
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
    .notEmpty()
    .withMessage("Entry ID is required"),
  body().custom((value, { req }) => {
    const rawChoice = req.body?.choice ?? req.body?.vote;
    const allowed = [...VOTE_TYPE_VALUES, "withdraw", "revoke", "none", null, undefined, ""];
    if (rawChoice !== undefined && !allowed.includes(rawChoice)) {
      throw new Error(`Vote selection must be one of: ${VOTE_TYPE_VALUES.join(", ")}, or withdraw`);
    }
    const rawOtp = req.body?.otp ?? req.body?.otpCode;
    if (rawOtp !== undefined && rawOtp !== null && String(rawOtp).trim().length > 0) {
      const clean = String(rawOtp).trim();
      if (clean.length < 4 || clean.length > 8) {
        throw new Error("Voting OTP must be 4-8 digits");
      }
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
    .notEmpty()
    .withMessage("Entry ID is required")
];
