import { District } from "../models/District.js";
import { Entry } from "../models/Entry.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get list of all active districts with stats
 * @route GET /api/v1/districts
 */
export const getDistricts = asyncHandler(async (req, res) => {
  const districts = await District.find({ active: true }).sort({ name: 1 });
  return res.status(200).json(
    new ApiResponse(200, { districts }, "Districts fetched successfully.")
  );
});

/**
 * @desc Get single district details by ID
 * @route GET /api/v1/districts/:id
 */
export const getDistrictById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const district = await District.findById(id);

  if (!district) {
    throw new ApiError(404, "District not found.");
  }

  // Count actual entry metrics for confirmation
  const entryCount = await Entry.countDocuments({ district: id, status: "published" });

  return res.status(200).json(
    new ApiResponse(200, { district, entryCount }, "District details fetched successfully.")
  );
});

/**
 * @desc Create new district (Admin)
 * @route POST /api/v1/districts
 */
export const createDistrict = asyncHandler(async (req, res) => {
  const { name, state, code, geometry } = req.body;

  const existingCode = await District.findOne({ code: code.toUpperCase() });
  if (existingCode) {
    throw new ApiError(409, `District code '${code}' already exists.`);
  }

  const district = await District.create({
    name,
    state,
    code: code.toUpperCase(),
    geometry: geometry || { type: "Polygon", coordinates: [] }
  });

  return res.status(201).json(
    new ApiResponse(201, { district }, "District created successfully.")
  );
});
