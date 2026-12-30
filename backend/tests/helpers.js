import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../src/app.js";

export const API = "/api/v1";

// Starts a temporary database, so tests never touch your real data.
export function useTestDatabase() {
  let mongo;
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri("job-portal-test");
  });
  afterAll(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });
}

let counter = 0;

// Registers a user and returns an agent: a client that keeps its cookies, like a browser.
export async function signUp(role, overrides = {}) {
  counter += 1;
  const account = {
    name: `Test ${role}`,
    email: `user${counter}@example.com`,
    password: "Password123",
    role,
    ...(role === "recruiter" && { companyName: "Test Company" }),
    ...overrides,
  };
  const agent = request.agent(app);
  const res = await agent.post(`${API}/auth/register`).send(account);
  if (res.status !== 201) throw new Error(`Sign up failed: ${JSON.stringify(res.body)}`);
  return { agent, account, user: res.body.data };
}

export const jobBody = {
  title: "React Developer (Fresher)",
  description: "Build and maintain user interfaces with React.",
  location: "Hyderabad",
  employmentType: "full-time",
  minExperience: 0,
  skills: ["React", "CSS"],
};

export async function createJob(agent, overrides = {}) {
  const res = await agent.post(`${API}/jobs`).send({ ...jobBody, ...overrides });
  if (res.status !== 201) throw new Error(`Create job failed: ${JSON.stringify(res.body)}`);
  return res.body.data;
}
