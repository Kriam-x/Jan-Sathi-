import { Representative } from "../models/Representative.js";
import { District } from "../models/District.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get representatives for a specific district (by Mongo ID, code, or slug)
 * @route GET /api/v1/districts/:idOrSlug/representatives
 */
export const getRepresentativesByDistrict = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;

  let district;
  if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
    district = await District.findById(idOrSlug);
  }

  if (!district) {
    district = await District.findOne({
      $or: [
        { code: idOrSlug.toUpperCase() },
        { name: { $regex: new RegExp(`^${idOrSlug}$`, "i") } }
      ]
    });
  }

  const slug = idOrSlug.toLowerCase();
  const districtId = district ? district._id : null;

  const filter = {
    $or: [
      ...(districtId ? [{ district: districtId }] : []),
      { districtSlug: slug },
      { districtSlug: { $regex: new RegExp(`^${slug}$`, "i") } }
    ]
  };

  const rawReps = await Representative.find(filter).sort({ createdAt: 1 }).lean();

  const representatives = rawReps.map((r) => ({
    ...r,
    id: r._id,
    district: r.districtSlug || (district ? district.code.toLowerCase() : slug)
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      { representatives, count: representatives.length },
      "Representatives fetched successfully."
    )
  );
});
