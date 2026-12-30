import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

const SALT_ROUNDS = 10; // each extra round doubles the work for us and for attackers
export const TOKEN_LIFETIME_SECONDS = 24 * 60 * 60; // 1 day

// Compared when the email is unknown, so both cases take a similar time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", SALT_ROUNDS);

export function createToken(user) {
  // Anyone holding the token can read this payload, so it holds only the id.
  return jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: TOKEN_LIFETIME_SECONDS });
}

export async function registerUser({ password, ...fields }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  return User.create({ ...fields, passwordHash }); // a repeated email becomes a 409 error
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  // One message for both cases, so nobody can discover which emails are registered.
  if (!user || !passwordMatches) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }
  if (!user.isActive) throw new AppError(403, "ACCOUNT_BLOCKED", "This account is blocked");
  return user;
}
