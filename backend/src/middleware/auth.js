import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

// Authentication: WHO are you?
export async function authenticate(req, res, next) {
  const token = req.cookies.token;
  if (!token) throw new AppError(401, "NOT_LOGGED_IN", "Please log in");

  const secret = env.jwtSecret; // outside try, so a missing secret is not reported as a bad login
  let payload;
  try {
    payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch {
    throw new AppError(401, "SESSION_EXPIRED", "Your session has ended. Please log in again");
  }

  // The token may be valid while the account is blocked or gone, so we check.
  const user = await User.findById(payload.sub);
  if (!user?.isActive) {
    throw new AppError(401, "ACCOUNT_UNAVAILABLE", "This account is not available");
  }
  req.user = user;
  next();
}

// Authorization: are you ALLOWED? Always use it after authenticate.
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, "FORBIDDEN", "Your account type cannot do this");
    }
    next();
  };
}
