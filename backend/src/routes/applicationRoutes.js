import { Router } from "express";
import * as applications from "../controllers/applicationController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { statusBody } from "../validators/applicationValidators.js";
import { idParams } from "../validators/common.js";

export const applicationRoutes = Router();

applicationRoutes.use(authenticate); // every route below needs a login

applicationRoutes.get("/me", authorize("jobseeker"), applications.listMine);
applicationRoutes.get("/:id", validate({ params: idParams }), applications.getOne);
applicationRoutes.patch(
  "/:id/status",
  authorize("recruiter"),
  validate({ params: idParams, body: statusBody }),
  applications.updateStatus
);
