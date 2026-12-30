import * as jobService from "../services/jobService.js";
import { sendData } from "../utils/respond.js";

export async function list(req, res) {
  const { jobs, meta } = await jobService.searchJobs(req.valid.query);
  sendData(res, jobs, { meta });
}

export async function getOne(req, res) {
  sendData(res, await jobService.getJob(req.valid.params.id));
}

export async function create(req, res) {
  sendData(res, await jobService.createJob(req.valid.body, req.user), { status: 201 });
}

export async function update(req, res) {
  const { params, body } = req.valid;
  sendData(res, await jobService.updateJob(params.id, body, req.user));
}

export async function remove(req, res) {
  await jobService.deleteJob(req.valid.params.id, req.user);
  res.status(204).end(); // success, with nothing to send back
}

export async function listMine(req, res) {
  sendData(res, await jobService.listRecruiterJobs(req.user));
}
