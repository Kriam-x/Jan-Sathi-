import { Router } from "express";
import {
  getSocialWorkers,
  createSocialWorker
} from "../controllers/socialWorker.controller.js";

const router = Router();

router.get("/", getSocialWorkers);
router.post("/", createSocialWorker);

export default router;
