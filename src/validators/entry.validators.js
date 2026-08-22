import { body, query, param } from "express-validator";
import { CLAIMED_STATUS_VALUES, ENTRY_STATUS_VALUES } from "../constants/index.js";

export const queryEntryValidator = [
  query("district")
    .optional()
    .isMongoId()
    .withMessage("Invalid district ID format"),
  query("claimedStatus")
    .optional()
    .isIn(CLAIMED_STATUS_VALUES)
    .withMessage(`claimedStatus must be one of: ${CLAIMED_STATUS_VALUES.join(", ")}`),
  query("status")
    .optional()
    .isIn(ENTRY_STATUS_VALUES)
    .withMessage(`status must be one of: ${ENTRY_STATUS_VALUES.join(", ")}`),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
];

export const getEntryByIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid Entry ID format")
];

export const createEntryValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Entry title is required"),
  body("district")
    .notEmpty()
    .withMessage("District ID is required")
    .isMongoId()
    .withMessage("Invalid District ID format"),
  body("budgetAmount")
    .optional()
    .isNumeric()
    .withMessage("Budget amount must be a number"),
  body("claimedStatus")
    .optional()
    .isIn(CLAIMED_STATUS_VALUES)
    .withMessage(`claimedStatus must be one of: ${CLAIMED_STATUS_VALUES.join(", ")}`)
];
