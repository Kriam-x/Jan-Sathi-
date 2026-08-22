import { body, param } from "express-validator";
import { VOTE_TYPE_VALUES } from "../constants/index.js";

export const voteOnEntryValidator = [
  param("entryId")
    .isMongoId()
    .withMessage("Invalid Entry ID format"),
  body("vote")
    .trim()
    .notEmpty()
    .withMessage("Vote selection is required")
    .isIn(VOTE_TYPE_VALUES)
    .withMessage(`Vote must be one of: ${VOTE_TYPE_VALUES.join(", ")}`)
];

export const getMyVoteValidator = [
  param("entryId")
    .isMongoId()
    .withMessage("Invalid Entry ID format")
];
