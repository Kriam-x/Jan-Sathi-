import { SocialWorker } from "../models/SocialWorker.js";
import { District } from "../models/District.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get list of social workers / volunteers with optional district & field filtering
 * @route GET /api/v1/social-workers
 */
export const getSocialWorkers = asyncHandler(async (req, res) => {
  const { district, field } = req.query;

  const filter = { active: true };

  if (district) {
    const slug = String(district).toLowerCase();
    filter.$or = [
      { districts: slug },
      { districts: { $regex: new RegExp(`^${slug}$`, "i") } }
    ];

    if (String(district).match(/^[0-9a-fA-F]{24}$/)) {
      filter.$or.push({ districtRefs: district });
    } else {
      const distObj = await District.findOne({
        $or: [
          { code: String(district).toUpperCase() },
          { name: { $regex: new RegExp(`^${district}$`, "i") } }
        ]
      });
      if (distObj) {
        filter.$or.push({ districtRefs: distObj._id });
        filter.$or.push({ districts: distObj.code.toLowerCase() });
      }
    }
  }

  if (field && field !== "all") {
    filter.fields = { $regex: new RegExp(`^${field}$`, "i") };
  }

  const rawWorkers = await SocialWorker.find(filter).sort({ createdAt: -1 }).lean();

  const socialWorkers = rawWorkers.map((w) => ({
    ...w,
    id: w._id
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      { socialWorkers, count: socialWorkers.length },
      "Social workers / volunteers fetched successfully."
    )
  );
});

/**
 * @desc Register a new social worker / volunteer
 * @route POST /api/v1/social-workers
 */
export const createSocialWorker = asyncHandler(async (req, res) => {
  const {
    name,
    phone,
    email,
    organisation,
    experience,
    pastExperience,
    fields,
    districts,
    about
  } = req.body;

  if (!name || !phone) {
    throw new ApiError(400, "Name and phone number are required.");
  }

  const cleanFields = Array.isArray(fields) ? fields.map((f) => String(f).toLowerCase()) : [];
  const cleanDistricts = Array.isArray(districts) ? districts.map((d) => String(d).toLowerCase()) : [];

  // Match district refs if Mongo ID or codes passed
  const matchedDistrictObjs = await District.find({
    $or: [
      { code: { $in: cleanDistricts.map((d) => d.toUpperCase()) } },
      { _id: { $in: cleanDistricts.filter((d) => d.match(/^[0-9a-fA-F]{24}$/)) } }
    ]
  });

  const worker = await SocialWorker.create({
    name,
    phone,
    email: email || null,
    organisation: organisation || null,
    experience: experience || null,
    pastExperience: pastExperience || null,
    fields: cleanFields,
    districts: cleanDistricts,
    districtRefs: matchedDistrictObjs.map((d) => d._id),
    about: about || null
  });

  const responseWorker = {
    ...worker.toObject(),
    id: worker._id
  };

  return res.status(201).json(
    new ApiResponse(201, { socialWorker: responseWorker }, "Volunteer registered successfully.")
  );
});
