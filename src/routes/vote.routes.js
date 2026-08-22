import { Router } from "express";
import {
  requestVoteOtp,
  castVote,
  getMyVoteOnEntry,
  getUserVoteHistory
} from "../controllers/vote.controller.js";
import {
  requestVoteOtpValidator,
  voteOnEntryValidator,
  getMyVoteValidator
} from "../validators/vote.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router({ mergeParams: true });

router.get("/me", verifyJWT, getUserVoteHistory);
router.post("/:entryId/vote/request-otp", verifyJWT, requestVoteOtpValidator, validate, requestVoteOtp);
router.post("/:entryId/vote", verifyJWT, voteOnEntryValidator, validate, castVote);
router.get("/:entryId/vote/me", verifyJWT, getMyVoteValidator, validate, getMyVoteOnEntry);

export default router;
