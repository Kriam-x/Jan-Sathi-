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
  doc.grievanceUrl = doc.grievanceUrl || "https://pgportal.gov.in";

  // Extract lat/lng from GeoJSON location.coordinates [longitude, latitude]
  // so the frontend MapCanvas centroidOf() can place markers.
  const coords = doc.location?.coordinates;
  if (Array.isArray(coords) && coords.length === 2) {
    doc.lng = coords[0]; // longitude first in GeoJSON
    doc.lat = coords[1]; // latitude second
  }

  return doc;
};

/**
 * @desc Get list of all active districts with stats and slug mappings
 * @route GET /api/v1/districts
 */
export const getDistricts = asyncHandler(async (req, res) => {
  const districts = await District.find({ active: true }).sort({ name: 1 }).lean();

  const districtIds = districts.map((d) => d._id);
  const entries = await Entry.find({ district: { $in: districtIds }, status: "published" }, "district voteSummary").lean();

  // Compute entryCount and votesCast per district
  const statsMap = {};
  entries.forEach((e) => {
    const distId = e.district.toString();
    if (!statsMap[distId]) statsMap[distId] = { entryCount: 0, votesCast: 0 };
    statsMap[distId].entryCount += 1;
    const v = e.voteSummary || {};
    statsMap[distId].votesCast += (v.fulfilled || 0) + (v.not_fulfilled || 0) + (v.unsure || 0);
  });

  const mappedDistricts = districts.map((d) => {
    const s = statsMap[d._id.toString()] || { entryCount: 0, votesCast: 0 };
    return {
      ...attachSlug(d),
      entryCount: s.entryCount,
      votesCast: s.votesCast
    };
  });

  return res.status(200).json(
    new ApiResponse(200, { districts: mappedDistricts }, "Districts fetched successfully.")
  );
});

/**
 * @desc Get single district details by ID, Code, or Slug with aggregated metrics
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

  // Compute actual entry count and total votes cast for this district
  const entries = await Entry.find({ district: district._id, status: "published" }, "voteSummary").lean();
  const entryCount = entries.length;
  const votesCast = entries.reduce((sum, e) => {
    const v = e.voteSummary || {};
    return sum + (v.fulfilled || 0) + (v.not_fulfilled || 0) + (v.unsure || 0);
  }, 0);

  const fullDistrictDetail = {
    ...mapped,
    entryCount,
    votesCast,
    grievanceUrl: mapped.grievanceUrl
  };

  return res.status(200).json(
    new ApiResponse(
      200,
      fullDistrictDetail,
      "District details fetched successfully."
    )
  );
});

/**
 * @desc Create new district (Admin)
 * @route POST /api/v1/districts
 */
export const createDistrict = asyncHandler(async (req, res) => {
  const { name, state, code, geometry, location, grievanceUrl } = req.body;

  const existingCode = await District.findOne({ code: code.toUpperCase() });
  if (existingCode) {
    throw new ApiError(409, `District code '${code}' already exists.`);
  }

  const district = await District.create({
    name,
    state,
    code: code.toUpperCase(),
    location: location || { type: "Point", coordinates: [78.0322, 30.3165] },
    grievanceUrl: grievanceUrl || "https://pgportal.gov.in",
    geometry: geometry || { type: "Polygon", coordinates: [] }
  });

  return res.status(201).json(
    new ApiResponse(201, { district: attachSlug(district) }, "District created successfully.")
  );
});
