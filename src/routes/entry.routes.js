import { Router } from "express";
import {
  getAvailableFilters,
  getEntries,
  getEntryById,
  createEntry
} from "../controllers/entry.controller.js";
import {
  queryEntryValidator,
  getEntryByIdValidator,
  createEntryValidator
} from "../validators/entry.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { optionalAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/filters", getAvailableFilters);
router.get("/", optionalAuth, queryEntryValidator, validate, getEntries);
router.get("/:id", optionalAuth, getEntryByIdValidator, validate, getEntryById);
router.post("/", createEntryValidator, validate, createEntry);

export default router;
