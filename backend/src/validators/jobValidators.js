import { z } from "zod";
import { EMPLOYMENT_TYPES, JOB_STATUSES } from "../models/Job.js";

const fields = {
  title: z.string("Title is required").trim().min(3, "Use at least 3 characters").max(120),
  description: z
    .string("Description is required")
    .trim()
    .min(20, "Use at least 20 characters")
    .max(5000),
  location: z.string("Location is required").trim().min(2, "Enter a location").max(80),
  employmentType: z.enum(EMPLOYMENT_TYPES, "Choose an employment type"),
  minExperience: z.number("Enter a number").int("Use whole years").min(0).max(40),
  skills: z.array(z.string().trim().min(1).max(40)).max(20, "Use at most 20 skills"),
};

// Fields not listed here, such as "recruiter", are removed automatically.
export const createJobBody = z.object({
  ...fields,
  minExperience: fields.minExperience.default(0),
  skills: fields.skills.default([]),
});

export const updateJobBody = z
  .object({ ...fields, status: z.enum(JOB_STATUSES) })
  .partial()
  .refine((body) => Object.keys(body).length > 0, "Send at least one field to change");

// Values in a URL are always text, so z.coerce turns "2" into 2.
export const searchJobsQuery = z.object({
  keyword: z.string().trim().max(100).optional(),
  location: z.string().trim().max(80).optional(),
  type: z.enum(EMPLOYMENT_TYPES).optional(),
  experience: z.coerce.number().int().min(0).max(40).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
