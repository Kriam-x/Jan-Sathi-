import { Router } from "express";
import { castVote, getMyVoteOnEntry } from "../controllers/vote.controller.js";
import { voteOnEntryValidator, getMyVoteValidator } from "../validators/vote.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router({ mergeParams: true });

router.post("/:entryId/vote", verifyJWT, voteOnEntryValidator, validate, castVote);
router.get("/:entryId/vote/me", verifyJWT, getMyVoteValidator, validate, getMyVoteOnEntry);

export default router;
