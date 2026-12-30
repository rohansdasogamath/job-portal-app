import { Router } from "express";
import * as applications from "../controllers/applicationController.js";
import * as jobs from "../controllers/jobController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { applyBody } from "../validators/applicationValidators.js";
import { idParams } from "../validators/common.js";
import { createJobBody, searchJobsQuery, updateJobBody } from "../validators/jobValidators.js";

export const jobRoutes = Router();

const recruiterOnly = [authenticate, authorize("recruiter")];
const jobSeekerOnly = [authenticate, authorize("jobseeker")];

// Public
jobRoutes.get("/", validate({ query: searchJobsQuery }), jobs.list);
jobRoutes.get("/:id", validate({ params: idParams }), jobs.getOne);

// Recruiter. The service also checks that the recruiter owns the job.
jobRoutes.post("/", recruiterOnly, validate({ body: createJobBody }), jobs.create);
jobRoutes.patch(
  "/:id",
  recruiterOnly,
  validate({ params: idParams, body: updateJobBody }),
  jobs.update
);
jobRoutes.delete("/:id", recruiterOnly, validate({ params: idParams }), jobs.remove);
jobRoutes.get(
  "/:id/applications",
  recruiterOnly,
  validate({ params: idParams }),
  applications.listApplicants
);

// Job seeker
jobRoutes.post(
  "/:id/applications",
  jobSeekerOnly,
  validate({ params: idParams, body: applyBody }),
  applications.apply
);
