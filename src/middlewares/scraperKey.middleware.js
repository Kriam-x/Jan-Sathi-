import { ApiError } from "../utils/ApiError.js";

/**
 * Validates x-scraper-key header against SCRAPER_API_KEY environment variable.
 */
export const verifyScraperKey = (req, res, next) => {
  const scraperKey = req.header("x-scraper-key");
  const expectedKey = process.env.SCRAPER_API_KEY || "change_me";

  if (!scraperKey || scraperKey !== expectedKey) {
    throw new ApiError(401, "Unauthorized scraper request. Invalid x-scraper-key header.");
  }

  next();
};
