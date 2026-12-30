import { z } from "zod";
import { STATUSES } from "../services/applicationStatus.js";

export const applyBody = z.object({
  coverLetter: z.string().trim().max(2000, "Use at most 2000 characters").default(""),
});

export const statusBody = z.object({
  status: z.enum(STATUSES, "Choose a valid status"),
});
