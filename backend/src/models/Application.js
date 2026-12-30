import mongoose from "mongoose";
import { schemaOptions } from "../utils/schemaOptions.js";
import { STATUSES } from "../services/applicationStatus.js";

// One application joins one job seeker to one job.
const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    coverLetter: { type: String, trim: true, maxlength: 2000, default: "" },
    status: { type: String, enum: STATUSES, default: "applied" },
    statusHistory: [
      {
        _id: false,
        status: { type: String, enum: STATUSES, required: true },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  schemaOptions
);

// The same person cannot apply to the same job twice. The database enforces this,
// even when two requests arrive at exactly the same time.
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
applicationSchema.index({ applicant: 1, createdAt: -1 }); // "my applications"

export const Application = mongoose.model("Application", applicationSchema);
