import { body, param } from "express-validator";

export const createDistrictValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("District name is required"),
  body("state")
    .trim()
    .notEmpty()
    .withMessage("State name is required"),
  body("code")
    .trim()
    .notEmpty()
    .withMessage("District code is required")
    .isLength({ min: 2, max: 10 })
    .withMessage("Code must be between 2 and 10 characters")
];

export const getDistrictByIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid District ID format")
];
