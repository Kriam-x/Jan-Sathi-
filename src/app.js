import express from "express";
import cors from "cors";
import helmet from "helmet";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import healthcheckRouter from "./routes/healthcheck.routes.js";
import authRouter from "./routes/auth.routes.js";
import districtRouter from "./routes/district.routes.js";
import entryRouter from "./routes/entry.routes.js";
import voteRouter from "./routes/vote.routes.js";
import scrapeRouter from "./routes/scrape.routes.js";
import adminRouter from "./routes/admin.routes.js";

const app = express();

// Security HTTP headers
app.use(helmet());

// CORS configuration (strictly per specification)
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "x-device-id", "x-scraper-key"],
  })
);

// Body parser
app.use(express.json({ limit: "160kb" }));
app.use(express.urlencoded({ extended: true, limit: "160kb" }));

// Route declarations
app.use("/api/v1", healthcheckRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/districts", districtRouter);
app.use("/api/v1/entries", voteRouter); // mounts /:entryId/vote & /:entryId/vote/me
app.use("/api/v1/entries", entryRouter);
app.use("/api/v1/scrape", scrapeRouter);
app.use("/api/v1/admin", adminRouter);

// Global Error Handler
app.use(errorHandler);

export default app;
