import { Router } from "express";
import {
  getDistricts,
  getDistrictById,
  createDistrict
} from "../controllers/district.controller.js";
import {
  createDistrictValidator,
  getDistrictByIdValidator
} from "../validators/district.validators.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.get("/", getDistricts);
router.get("/:id", getDistrictByIdValidator, validate, getDistrictById);
router.post("/", createDistrictValidator, validate, createDistrict);

export default router;
