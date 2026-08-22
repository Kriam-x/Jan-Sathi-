import { Router } from "express";
import {
  getDistricts,
  getDistrictById,
  createDistrict
} from "../controllers/district.controller.js";
import { getRepresentativesByDistrict } from "../controllers/representative.controller.js";
import { createDistrictValidator } from "../validators/district.validators.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.get("/", getDistricts);
router.get("/:idOrSlug/representatives", getRepresentativesByDistrict);
router.get("/:id", getDistrictById);
router.post("/", createDistrictValidator, validate, createDistrict);

export default router;
