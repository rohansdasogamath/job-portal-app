// Builds the Express app and exports it. It does not listen on a port, so that
// Vercel, the tests and server.js can all use the same app.
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { checkOrigin } from "./middleware/security.js";
import { applicationRoutes } from "./routes/applicationRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { jobRoutes } from "./routes/jobRoutes.js";
import { recruiterRoutes } from "./routes/recruiterRoutes.js";
import { AppError } from "./utils/AppError.js";
import { sendData } from "./utils/respond.js";

const app = express();
if (process.env.VERCEL) app.set("trust proxy", 1); // Vercel's proxy tells us the visitor's IP

// Middleware runs from top to bottom for every request.
app.use(helmet()); // security headers
app.use(cors({ origin: env.clientUrls, credentials: true }));
app.use(checkOrigin);
app.use(express.json({ limit: "100kb" })); // turns the JSON body into req.body
app.use(cookieParser()); // turns the Cookie header into req.cookies

// On Vercel the app can start fresh at any time, so each request makes sure
// the database is connected. Usually this returns immediately.
app.use("/api/v1", async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error("Database connection failed:", err.message);
    throw new AppError(503, "DATABASE_UNAVAILABLE", "The service is temporarily unavailable");
  }
  next();
});

app.get("/api/v1/health", (req, res) => sendData(res, { status: "ok" }));
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/recruiter", recruiterRoutes);
app.use("/api/v1/applications", applicationRoutes);

app.use(notFound); // reached only when no route matched
app.use(errorHandler); // must be last

export default app;
