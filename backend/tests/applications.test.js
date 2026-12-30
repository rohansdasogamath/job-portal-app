import request from "supertest";
import app from "../src/app.js";
import { API, createJob, signUp, useTestDatabase } from "./helpers.js";

useTestDatabase();

let owner, other, seeker, job;
beforeAll(async () => {
  owner = await signUp("recruiter");
  other = await signUp("recruiter");
  seeker = await signUp("jobseeker", { name: "Ravi" });
});
beforeEach(async () => {
  job = await createJob(owner.agent);
});

const apply = (agent, id = job.id) =>
  agent.post(`${API}/jobs/${id}/applications`).send({ coverLetter: "Hello" });
const move = (agent, id, status) =>
  agent.patch(`${API}/applications/${id}/status`).send({ status });

describe("applying", () => {
  test("needs a job seeker login", async () => {
    expect((await apply(request(app))).status).toBe(401);
    expect((await apply(owner.agent)).status).toBe(403);
  });

  test("works once per job", async () => {
    const first = await apply(seeker.agent);
    expect(first.status).toBe(201);
    expect(first.body.data.status).toBe("applied");

    const second = await apply(seeker.agent);
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe("DUPLICATE_APPLICATION");
  });

  test("allows only one when many requests arrive together", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => apply(seeker.agent)));
    const codes = results.map((res) => res.status).sort();
    expect(codes).toEqual([201, 409, 409, 409, 409]);
  });

  test("is refused for closed and unknown jobs", async () => {
    await owner.agent.patch(`${API}/jobs/${job.id}`).send({ status: "closed" });
    expect((await apply(seeker.agent)).body.error.code).toBe("JOB_CLOSED");
    expect((await apply(seeker.agent, "a".repeat(24))).status).toBe(404);
  });
});

describe("viewing applications", () => {
  test("the job seeker sees own applications, the owner sees applicants", async () => {
    const { id } = (await apply(seeker.agent)).body.data;

    const mine = await seeker.agent.get(`${API}/applications/me`);
    expect(mine.body.data[0]).toMatchObject({ id, job: { id: job.id, title: job.title } });

    const list = await owner.agent.get(`${API}/jobs/${job.id}/applications`);
    expect(list.body.data.applications[0].applicant.name).toBe("Ravi");
    expect(list.body.data.applications[0].applicant.passwordHash).toBeUndefined();
    expect((await other.agent.get(`${API}/jobs/${job.id}/applications`)).status).toBe(403);

    const jobs = await owner.agent.get(`${API}/recruiter/jobs`);
    expect(jobs.body.data.find((j) => j.id === job.id).applicantCount).toBe(1);
  });

  test("one application is visible only to its applicant and the job owner", async () => {
    const { id } = (await apply(seeker.agent)).body.data;
    const stranger = await signUp("jobseeker");
    const read = (user) => user.agent.get(`${API}/applications/${id}`);
    expect((await read(seeker)).status).toBe(200);
    expect((await read(owner)).status).toBe(200);
    expect((await read(other)).status).toBe(403);
    expect((await read(stranger)).status).toBe(403);
  });
});

describe("status updates", () => {
  test("follow the full path, and the job seeker sees each step", async () => {
    const { id } = (await apply(seeker.agent)).body.data;
    for (const status of ["under_review", "shortlisted", "interview_scheduled", "selected"]) {
      expect((await move(owner.agent, id, status)).status).toBe(200);
    }
    const seen = (await seeker.agent.get(`${API}/applications/${id}`)).body.data;
    expect(seen.status).toBe("selected");
    expect(seen.statusHistory.map((step) => step.status)).toEqual([
      "applied",
      "under_review",
      "shortlisted",
      "interview_scheduled",
      "selected",
    ]);
  });

  test("cannot skip steps, use unknown values or leave a final status", async () => {
    const { id } = (await apply(seeker.agent)).body.data;
    expect((await move(owner.agent, id, "selected")).status).toBe(409);
    expect((await move(owner.agent, id, "hired")).status).toBe(400);
    await move(owner.agent, id, "under_review");
    await move(owner.agent, id, "rejected");
    expect((await move(owner.agent, id, "shortlisted")).status).toBe(409);
  });

  test("only the job's owner can make them", async () => {
    const { id } = (await apply(seeker.agent)).body.data;
    expect((await move(seeker.agent, id, "under_review")).status).toBe(403);
    expect((await move(other.agent, id, "under_review")).status).toBe(403);
  });

  test("two updates at the same moment: only one wins", async () => {
    const { id } = (await apply(seeker.agent)).body.data;
    for (const status of ["under_review", "shortlisted", "interview_scheduled"]) {
      await move(owner.agent, id, status);
    }
    // Both results are final, so the second request must fail in either order.
    const results = await Promise.all([
      move(owner.agent, id, "selected"),
      move(owner.agent, id, "rejected"),
    ]);
    expect(results.map((res) => res.status).sort()).toEqual([200, 409]);
  });
});

test("a job with applications can be closed but not deleted", async () => {
  await apply(seeker.agent);
  const res = await owner.agent.delete(`${API}/jobs/${job.id}`);
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe("JOB_HAS_APPLICATIONS");
});
