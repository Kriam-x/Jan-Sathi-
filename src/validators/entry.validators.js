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
  query("category")
    .optional()
    .trim(),
  query("subCategory")
    .optional()
    .trim(),
  query("sourceType")
    .optional()
    .trim(),
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("startDate must be a valid ISO Date or YYYY-MM-DD format"),
  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("endDate must be a valid ISO Date or YYYY-MM-DD format"),
  query("timeframe")
    .optional()
    .isIn(["today", "this_week", "this_month", "this_year", "past_7_days", "past_30_days", "past_365_days"])
    .withMessage("Invalid timeframe parameter"),
  query("sortBy")
    .optional()
    .isIn(["datePublished", "createdAt", "budgetAmount", "totalVotes", "title"])
    .withMessage("sortBy must be one of: datePublished, createdAt, budgetAmount, totalVotes, title"),
  query("sortOrder")
    .optional()
    .isIn(["desc", "asc", "-1", "1"])
    .withMessage("sortOrder must be desc or asc"),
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
  body("category")
    .optional()
    .trim(),
  body("subCategory")
    .optional()
    .trim(),
  body("sourceType")
    .optional()
    .trim(),
  body("budgetAmount")
    .optional()
    .isNumeric()
    .withMessage("Budget amount must be a number"),
  body("claimedStatus")
    .optional()
    .isIn(CLAIMED_STATUS_VALUES)
    .withMessage(`claimedStatus must be one of: ${CLAIMED_STATUS_VALUES.join(", ")}`)
];
