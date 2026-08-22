import { Router } from "express";
import { pushScrapeJob } from "../controllers/scrape.controller.js";
import { verifyScraperKey } from "../middlewares/scraperKey.middleware.js";

const router = Router();

router.post("/jobs", verifyScraperKey, pushScrapeJob);

export default router;
