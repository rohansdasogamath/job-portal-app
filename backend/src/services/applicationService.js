import { Application } from "../models/Application.js";
import { AppError } from "../utils/AppError.js";
import { canMove } from "./applicationStatus.js";
import { getJob, getOwnedJob } from "./jobService.js";

const JOB_SUMMARY = "title companyName location employmentType status recruiter";

export async function applyToJob(jobId, coverLetter, applicant) {
  const job = await getJob(jobId);
  if (job.status !== "open") {
    throw new AppError(409, "JOB_CLOSED", "This job is no longer accepting applications");
  }
  // We do not check for an earlier application here. The unique index rejects
  // a duplicate, and the error handler turns that into a 409 response.
  return Application.create({
    job: job._id,
    applicant: applicant._id,
    coverLetter,
    statusHistory: [{ status: "applied" }],
  });
}

export function listMyApplications(applicant) {
  return Application.find({ applicant: applicant._id })
    .populate("job", JOB_SUMMARY)
    .sort({ createdAt: -1 });
}

export async function listApplicants(jobId, recruiter) {
  const job = await getOwnedJob(jobId, recruiter);
  const applications = await Application.find({ job: job._id })
    .populate("applicant", "name email")
    .sort({ createdAt: -1 });
  return { job, applications };
}

async function findApplication(id) {
  const application = await Application.findById(id)
    .populate("job", JOB_SUMMARY)
    .populate("applicant", "name email");
  if (!application) {
    throw new AppError(404, "APPLICATION_NOT_FOUND", "Application not found");
  }
  return application;
}

export async function getApplication(id, user) {
  const application = await findApplication(id);
  const isApplicant = application.applicant?._id.equals(user._id);
  const isJobOwner = application.job?.recruiter.equals(user._id);
  if (!isApplicant && !isJobOwner) {
    throw new AppError(403, "FORBIDDEN", "You cannot view this application");
  }
  return application;
}

export async function updateStatus(id, newStatus, recruiter) {
  const application = await findApplication(id);
  if (!application.job?.recruiter.equals(recruiter._id)) {
    throw new AppError(403, "NOT_JOB_OWNER", "This job belongs to another recruiter");
  }

  const current = application.status;
  if (!canMove(current, newStatus)) {
    throw new AppError(
      409,
      "INVALID_STATUS_CHANGE",
      `An application cannot move from "${current}" to "${newStatus}"`
    );
  }

  // Matching the current status again protects us if another tab changed it first.
  const updated = await Application.findOneAndUpdate(
    { _id: id, status: current },
    { $set: { status: newStatus }, $push: { statusHistory: { status: newStatus } } },
    { returnDocument: "after" }
  ).populate("applicant", "name email");
  if (!updated) {
    throw new AppError(409, "STATUS_CHANGED", "The status just changed. Reload and try again");
  }
  return updated;
}
