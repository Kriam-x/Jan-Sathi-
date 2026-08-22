import { District } from "../models/District.js";
import { Entry } from "../models/Entry.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const attachSlug = (districtObj) => {
  if (!districtObj) return districtObj;
  const doc = districtObj.toObject ? districtObj.toObject() : { ...districtObj };
  doc.slug = doc.code ? doc.code.toLowerCase() : doc.name.toLowerCase().replace(/\s+/g, "-");
  doc.id = doc._id;
  return doc;
};

/**
 * @desc Get list of all active districts with stats and slug mappings
 * @route GET /api/v1/districts
 */
export const getDistricts = asyncHandler(async (req, res) => {
  const districts = await District.find({ active: true }).sort({ name: 1 });
  const mappedDistricts = districts.map(attachSlug);

  return res.status(200).json(
    new ApiResponse(200, { districts: mappedDistricts }, "Districts fetched successfully.")
  );
});

/**
 * @desc Get single district details by ID, Code, or Slug
 * @route GET /api/v1/districts/:id
 */
export const getDistrictById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  let district;
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    district = await District.findById(id);
  }

  if (!district) {
    district = await District.findOne({
      $or: [
        { code: id.toUpperCase() },
        { name: { $regex: new RegExp(`^${id}$`, "i") } }
      ]
    });
  }

  if (!district) {
    throw new ApiError(404, "District not found.");
  }

  const mapped = attachSlug(district);
  const entryCount = await Entry.countDocuments({ district: district._id, status: "published" });

  return res.status(200).json(
    new ApiResponse(200, { district: mapped, entryCount }, "District details fetched successfully.")
  );
});

/**
 * @desc Create new district (Admin)
 * @route POST /api/v1/districts
 */
export const createDistrict = asyncHandler(async (req, res) => {
  const { name, state, code, geometry, location } = req.body;

  const existingCode = await District.findOne({ code: code.toUpperCase() });
  if (existingCode) {
    throw new ApiError(409, `District code '${code}' already exists.`);
  }

  const district = await District.create({
    name,
    state,
    code: code.toUpperCase(),
    location: location || { type: "Point", coordinates: [78.0322, 30.3165] },
    geometry: geometry || { type: "Polygon", coordinates: [] }
  });

  return res.status(201).json(
    new ApiResponse(201, { district: attachSlug(district) }, "District created successfully.")
  );
});
