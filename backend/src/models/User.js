import mongoose from "mongoose";
import { schemaOptions } from "../utils/schemaOptions.js";

export const ROLES = ["jobseeker", "recruiter"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // unique creates a database index, so two accounts cannot share an email
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false means queries leave the hash out unless we ask for it
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true },
    companyName: { type: String, trim: true, maxlength: 120 }, // recruiters only
    isActive: { type: Boolean, default: true },
  },
  schemaOptions
);

export const User = mongoose.model("User", userSchema);
