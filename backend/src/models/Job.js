import mongoose from "mongoose";
import { schemaOptions } from "../utils/schemaOptions.js";

export const EMPLOYMENT_TYPES = ["full-time", "part-time", "internship", "contract"];
export const JOB_STATUSES = ["open", "closed"];

const jobSchema = new mongoose.Schema(
  {
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // Copied from the recruiter, so job lists do not need a second query
    companyName: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    location: { type: String, required: true, trim: true, maxlength: 80 },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, required: true },
    minExperience: { type: Number, min: 0, max: 40, default: 0 }, // years; 0 = freshers
    skills: { type: [String], default: [] },
    status: { type: String, enum: JOB_STATUSES, default: "open" },
  },
  schemaOptions
);

jobSchema.index({ status: 1, createdAt: -1 }); // newest open jobs
jobSchema.index({ recruiter: 1, createdAt: -1 }); // "my jobs"

export const Job = mongoose.model("Job", jobSchema);
