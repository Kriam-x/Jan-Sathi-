import { Router } from "express";
import {
  getScrapeJobs,
  approveScrapeJobItem,
  getFraudReviewFlags
} from "../controllers/admin.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { verifyAdmin } from "../middlewares/admin.middleware.js";

const router = Router();

// Protect all admin routes with JWT + Admin role verification
router.use(verifyJWT, verifyAdmin);

router.get("/scrape-jobs", getScrapeJobs);
router.post("/scrape-jobs/:jobId/approve-item/:itemId", approveScrapeJobItem);
router.get("/fraud-review", getFraudReviewFlags);

export default router;
