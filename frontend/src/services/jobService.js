import { api } from "./api.js";

// Returns { data: jobs, meta: { page, total, totalPages } }
export const searchJobs = (params) => api.get("/jobs", { params });
export const getJob = async (id) => (await api.get(`/jobs/${id}`)).data;
export const getMyJobs = async () => (await api.get("/recruiter/jobs")).data;
export const createJob = async (job) => (await api.post("/jobs", job)).data;
export const updateJob = async (id, changes) => (await api.patch(`/jobs/${id}`, changes)).data;
export const deleteJob = (id) => api.delete(`/jobs/${id}`);
