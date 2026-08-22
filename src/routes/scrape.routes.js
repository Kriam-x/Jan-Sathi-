import { Router } from "express";
import {
    pushScrapeJob,
    handleIngestRequest,
    handleSeedDelhi,
    handleRefreshDelhi,
    getCivicCards,
    getCivicCard,
    scrapeSingleUrl
} from "../controllers/scrape.controller.js";
import { verifyScraperKey } from "../middlewares/scraperKey.middleware.js";

const router = Router();

// 1. Scrape Job ingestion into MongoDB staging queue (Protected)
router.route("/jobs").post(verifyScraperKey, pushScrapeJob);

// 2. Primary unified multi-format ingestion endpoint
router.route("/").post(handleIngestRequest);
router.route("/ingest").post(handleIngestRequest);

// 3. Automated Delhi Civic Data Seeder & Live Refresh
router.route("/seed/delhi").post(handleSeedDelhi);
router.route("/refresh").post(handleRefreshDelhi);

// 4. Civic Action Cards retrieval endpoints (Supports ?category=...&district=...&search=...)
router.route("/cards").get(getCivicCards);
router.route("/cards/:id").get(getCivicCard);

// 5. Firecrawl direct single URL scrape endpoint
router.route("/single").post(scrapeSingleUrl);

export default router;
