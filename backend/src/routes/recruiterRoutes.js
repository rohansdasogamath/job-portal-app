import { Router } from "express";
import * as jobs from "../controllers/jobController.js";
import { authenticate, authorize } from "../middleware/auth.js";

export const recruiterRoutes = Router();

recruiterRoutes.get("/jobs", authenticate, authorize("recruiter"), jobs.listMine);
