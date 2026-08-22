import { Router } from "express";
import {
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

router.get("/", queryEntryValidator, validate, getEntries);
router.get("/:id", optionalAuth, getEntryByIdValidator, validate, getEntryById);
router.post("/", createEntryValidator, validate, createEntry);

export default router;
