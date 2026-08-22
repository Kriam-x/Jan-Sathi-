import express from "express";
import cors from "cors";
import helmet from "helmet";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import healthcheckRouter from "./routes/healthcheck.routes.js";
import authRouter from "./routes/auth.routes.js";
import districtRouter from "./routes/district.routes.js";
import entryRouter from "./routes/entry.routes.js";
import voteRouter from "./routes/vote.routes.js";
import socialWorkerRouter from "./routes/socialWorker.routes.js";
import scrapeRouter from "./routes/scrape.routes.js";
import adminRouter from "./routes/admin.routes.js";

const app = express();

// Security HTTP headers
app.use(helmet({ crossOriginResourcePolicy: false }));

// CORS configuration (allow all localhost origins seamlessly)
app.use(
  cors({
    origin: (origin, callback) => callback(null, true),
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-device-id", "x-scraper-key", "x-latitude", "x-longitude"],
  })
);

// Body parser
app.use(express.json({ limit: "160kb" }));
app.use(express.urlencoded({ extended: true, limit: "160kb" }));

// Route declarations & aliases for seamless frontend integration
app.use("/api/v1", healthcheckRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", authRouter); // Supports /users/me & /users/me/district
app.use("/api/v1/districts", districtRouter);
app.use("/api/v1/social-workers", socialWorkerRouter); // Supports GET & POST /social-workers
app.use("/api/v1/votes", voteRouter); // Supports /votes/me
app.use("/api/v1/entries", voteRouter); // Mounts /:entryId/vote & /:entryId/vote/me
app.use("/api/v1/entries", entryRouter);
app.use("/api/v1/scrape", scrapeRouter);
app.use("/api/v1/admin", adminRouter);

// Global Error Handler
app.use(errorHandler);

export default app;
