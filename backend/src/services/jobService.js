import { Application } from "../models/Application.js";
import { Job } from "../models/Job.js";
import { AppError } from "../utils/AppError.js";

// Makes characters such as ( or * plain text inside a search pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const contains = (text) => ({ $regex: escapeRegex(text), $options: "i" });

export async function searchJobs({ keyword, location, type, experience, page, limit }) {
  const filter = { status: "open" };
  if (keyword) {
    const match = contains(keyword);
    filter.$or = [{ title: match }, { companyName: match }, { skills: match }];
  }
  if (location) filter.location = contains(location);
  if (type) filter.employmentType = type;
  if (experience !== undefined) filter.minExperience = { $lte: experience };

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Job.countDocuments(filter),
  ]);
  return { jobs, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function getJob(id) {
  const job = await Job.findById(id);
  if (!job) throw new AppError(404, "JOB_NOT_FOUND", "Job not found");
  return job;
}

// Use this before any change: having the recruiter role is not enough.
export async function getOwnedJob(id, recruiter) {
  const job = await getJob(id);
  if (!job.recruiter.equals(recruiter._id)) {
    throw new AppError(403, "NOT_JOB_OWNER", "This job belongs to another recruiter");
  }
  return job;
}

export function createJob(fields, recruiter) {
  // The owner comes from the verified login, never from the request body.
  return Job.create({
    ...fields,
    recruiter: recruiter._id,
    companyName: recruiter.companyName,
  });
}

export async function updateJob(id, changes, recruiter) {
  const job = await getOwnedJob(id, recruiter);
  job.set(changes);
  return job.save();
}

export async function deleteJob(id, recruiter) {
  const job = await getOwnedJob(id, recruiter);
  if (await Application.exists({ job: job._id })) {
    throw new AppError(
      409,
      "JOB_HAS_APPLICATIONS",
      "This job has applications, so it cannot be deleted. Close it instead"
    );
  }
  await job.deleteOne();
}

export async function listRecruiterJobs(recruiter) {
  const jobs = await Job.find({ recruiter: recruiter._id }).sort({ createdAt: -1 });

  // One query counts the applicants for every job, instead of one query per job
  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map((job) => job._id) } } },
    { $group: { _id: "$job", count: { $sum: 1 } } },
  ]);
  const countByJob = new Map(counts.map(({ _id, count }) => [_id.toString(), count]));
  return jobs.map((job) => ({ ...job.toJSON(), applicantCount: countByJob.get(job.id) ?? 0 }));
}
