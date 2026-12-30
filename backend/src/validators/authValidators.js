import { z } from "zod";
import { ROLES } from "../models/User.js";

const email = z.string("Email is required").trim().toLowerCase().pipe(z.email("Enter a valid email"));

export const registerBody = z
  .object({
    name: z.string("Name is required").trim().min(2, "Enter your name").max(80),
    email,
    password: z
      .string("Password is required")
      .min(8, "Use at least 8 characters")
      // bcrypt ignores everything after 72 bytes, so we do not accept more
      .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long"),
    role: z.enum(ROLES, "Choose job seeker or recruiter"),
    companyName: z.string().trim().max(120).optional(),
  })
  .refine((body) => body.role !== "recruiter" || body.companyName, {
    path: ["companyName"],
    message: "Company name is required for recruiters",
  })
  .transform((body) => (body.role === "recruiter" ? body : { ...body, companyName: undefined }));

// z.string() also blocks NoSQL injection such as { "email": { "$ne": null } }
export const loginBody = z.object({
  email,
  password: z.string("Password is required").min(1, "Password is required"),
});
