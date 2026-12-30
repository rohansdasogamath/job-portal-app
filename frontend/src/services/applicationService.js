import { api } from "./api.js";

export const applyToJob = async (jobId, coverLetter) =>
  (await api.post(`/jobs/${jobId}/applications`, { coverLetter })).data;
export const getMyApplications = async () => (await api.get("/applications/me")).data;
// Returns { job, applications }
export const getApplicants = async (jobId) => (await api.get(`/jobs/${jobId}/applications`)).data;
export const updateStatus = async (id, status) =>
  (await api.patch(`/applications/${id}/status`, { status })).data;
