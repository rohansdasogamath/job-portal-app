import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

// CSRF protection: browsers send an Origin header with requests that change data.
// If it is not our website, we refuse. Tools such as Postman send no Origin.
export function checkOrigin(req, res, next) {
  const origin = req.get("origin");
  if (!SAFE_METHODS.includes(req.method) && origin && !env.clientUrls.includes(origin)) {
    throw new AppError(403, "ORIGIN_NOT_ALLOWED", "This website may not call the API");
  }
  next();
}

// Slows down password guessing: 10 wrong attempts per account and address in 15 minutes.
// Counts live in memory, so each serverless instance has its own count.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}|${String(req.body?.email).trim().toLowerCase()}`,
  handler: () => {
    throw new AppError(429, "TOO_MANY_ATTEMPTS", "Too many attempts. Try again in 15 minutes");
  },
});
