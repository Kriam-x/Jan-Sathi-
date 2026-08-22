import { ApiError } from "../utils/ApiError.js";

/**
 * Ensures authenticated user has admin role.
 */
export const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    throw new ApiError(403, "Access denied. Admin role required.");
  }
  next();
};
