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
  body("vote")
    .trim()
    .notEmpty()
    .withMessage("Vote selection is required")
    .isIn(VOTE_TYPE_VALUES)
    .withMessage(`Vote must be one of: ${VOTE_TYPE_VALUES.join(", ")}`),
  body("otp")
    .trim()
    .notEmpty()
    .withMessage("OTP is required to verify your vote")
    .isLength({ min: 4, max: 8 })
    .withMessage("OTP must be between 4 and 8 digits"),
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
