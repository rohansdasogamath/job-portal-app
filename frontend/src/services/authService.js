import { api } from "./api.js";

export const getCurrentUser = async () => (await api.get("/auth/me")).data;
export const register = async (form) => (await api.post("/auth/register", form)).data;
export const login = async (form) => (await api.post("/auth/login", form)).data;
export const logout = () => api.post("/auth/logout");
