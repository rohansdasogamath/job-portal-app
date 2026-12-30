import { jest } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import { canMove, STATUSES } from "../src/services/applicationStatus.js";
import { API, useTestDatabase } from "./helpers.js";

describe("when the database is not available", () => {
  test("answers 503 without revealing details", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = await request(app).get(`${API}/jobs`);
    log.mockRestore();
    expect(res.status).toBe(503);
    expect(res.body.error.message).toBe("The service is temporarily unavailable");
  });
});

describe("general behaviour", () => {
  useTestDatabase();

  test("health check works once the database is back", async () => {
    expect((await request(app).get(`${API}/health`)).body.data).toEqual({ status: "ok" });
  });

  test("unknown addresses and broken JSON use our error format", async () => {
    const missing = await request(app).get(`${API}/nothing`);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe("ROUTE_NOT_FOUND");

    const broken = await request(app)
      .post(`${API}/auth/login`)
      .set("Content-Type", "application/json")
      .send("{oops");
    expect(broken.status).toBe(400);
    expect(broken.body.error.code).toBe("INVALID_JSON");
  });

  test("refuses changes requested by another website", async () => {
    const from = (origin) =>
      request(app).post(`${API}/auth/logout`).set("Origin", origin);
    expect((await from("https://evil.example")).status).toBe(403);
    expect((await from("http://localhost:5173")).status).toBe(200);
  });
});

describe("status rules", () => {
  test("allow exactly the planned steps", () => {
    const allowed = STATUSES.flatMap((from) =>
      STATUSES.filter((to) => canMove(from, to)).map((to) => `${from} > ${to}`)
    );
    expect(allowed).toEqual([
      "applied > under_review",
      "under_review > shortlisted",
      "under_review > rejected",
      "shortlisted > interview_scheduled",
      "shortlisted > rejected",
      "interview_scheduled > selected",
      "interview_scheduled > rejected",
    ]);
  });
});
