import * as applicationService from "../services/applicationService.js";
import { sendData } from "../utils/respond.js";

export async function apply(req, res) {
  const { params, body } = req.valid;
  const application = await applicationService.applyToJob(params.id, body.coverLetter, req.user);
  sendData(res, application, { status: 201 });
}

export async function listMine(req, res) {
  sendData(res, await applicationService.listMyApplications(req.user));
}

export async function listApplicants(req, res) {
  sendData(res, await applicationService.listApplicants(req.valid.params.id, req.user));
}

export async function getOne(req, res) {
  sendData(res, await applicationService.getApplication(req.valid.params.id, req.user));
}

export async function updateStatus(req, res) {
  const { params, body } = req.valid;
  sendData(res, await applicationService.updateStatus(params.id, body.status, req.user));
}
