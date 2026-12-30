import request from "supertest";
import app from "../src/app.js";
import { API, createJob, jobBody, signUp, useTestDatabase } from "./helpers.js";

useTestDatabase();

let owner, other, seeker;
beforeAll(async () => {
  owner = await signUp("recruiter", { companyName: "Acme" });
  other = await signUp("recruiter");
  seeker = await signUp("jobseeker");
});

describe("creating jobs", () => {
  test("needs a login and the recruiter role", async () => {
    expect((await request(app).post(`${API}/jobs`).send(jobBody)).status).toBe(401);
    expect((await seeker.agent.post(`${API}/jobs`).send(jobBody)).status).toBe(403);
  });

  test("takes the owner from the login, not from the body", async () => {
    const job = await createJob(owner.agent, { recruiter: other.user.id, companyName: "Fake" });
    expect(job.recruiter).toBe(owner.user.id);
    expect(job.companyName).toBe("Acme");
    expect(job.status).toBe("open");
  });

  test("reports each wrong field", async () => {
    const res = await owner.agent.post(`${API}/jobs`).send({ title: "x", employmentType: "gig" });
    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(
      expect.arrayContaining(["title", "description", "location", "employmentType"])
    );
  });
});

describe("searching jobs", () => {
  const titles = async (query) => {
    const res = await request(app).get(`${API}/jobs`).query(query);
    expect(res.status).toBe(200);
    return res.body.data.map((job) => job.title);
  };

  beforeAll(async () => {
    await createJob(owner.agent, {
      title: "Search Senior Java",
      location: "Pune",
      employmentType: "contract",
      minExperience: 5,
      skills: ["Java"],
    });
    await createJob(owner.agent, {
      title: "Search Intern",
      location: "Pune",
      employmentType: "internship",
      skills: ["Python"],
    });
    const closed = await createJob(owner.agent, { title: "Search Closed" });
    await owner.agent.patch(`${API}/jobs/${closed.id}`).send({ status: "closed" });
  });

  test("filters by keyword, location, type and experience", async () => {
    expect(await titles({ keyword: "pyth" })).toEqual(["Search Intern"]);
    expect(await titles({ keyword: "search", location: "pune" })).toHaveLength(2);
    expect(await titles({ type: "contract" })).toEqual(["Search Senior Java"]);
    expect(await titles({ keyword: "search", experience: 0 })).toEqual(["Search Intern"]);
    expect(await titles({ keyword: "search", experience: 5 })).toHaveLength(2);
  });

  test("hides closed jobs", async () => {
    expect(await titles({ keyword: "Search Closed" })).toEqual([]);
  });

  test("treats special characters as plain text", async () => {
    expect(await titles({ keyword: "(Fresher" })).toHaveLength(1);
    expect(await titles({ keyword: ".*" })).toEqual([]);
  });

  test("returns pages without repeating jobs", async () => {
    const page = (n) => request(app).get(`${API}/jobs`).query({ page: n, limit: 2 });
    const [first, second] = [await page(1), await page(2)];
    expect(first.body.meta).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 });
    const ids = [...first.body.data, ...second.body.data].map((job) => job.id);
    expect(new Set(ids).size).toBe(3);
  });

  test("rejects invalid filters", async () => {
    const res = await request(app).get(`${API}/jobs`).query({ limit: 1000 });
    expect(res.status).toBe(400);
  });
});

describe("one job", () => {
  test("can be read by anyone; bad and unknown ids are handled", async () => {
    const job = await createJob(owner.agent);
    expect((await request(app).get(`${API}/jobs/${job.id}`)).body.data.id).toBe(job.id);
    expect((await request(app).get(`${API}/jobs/bad-id`)).status).toBe(400);
    expect((await request(app).get(`${API}/jobs/${"a".repeat(24)}`)).status).toBe(404);
  });

  test("only its owner can edit or delete it", async () => {
    const job = await createJob(owner.agent);
    const url = `${API}/jobs/${job.id}`;
    expect((await other.agent.patch(url).send({ title: "Stolen" })).status).toBe(403);
    expect((await other.agent.delete(url)).status).toBe(403);

    const edited = await owner.agent.patch(url).send({ title: "New title" });
    expect(edited.body.data.title).toBe("New title");
    expect(edited.body.data.location).toBe(job.location); // other fields stay

    expect((await owner.agent.patch(url).send({})).status).toBe(400);
    expect((await owner.agent.delete(url)).status).toBe(204);
    expect((await request(app).get(url)).status).toBe(404);
  });
});
