import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../src/app.js";
import { User } from "../src/models/User.js";
import { API, signUp, useTestDatabase } from "./helpers.js";

useTestDatabase();

const register = (body) => request(app).post(`${API}/auth/register`).send(body);
const login = (body) => request(app).post(`${API}/auth/login`).send(body);
const valid = {
  name: "Asha",
  email: "asha@example.com",
  password: "Password123",
  role: "jobseeker",
};

describe("register", () => {
  test("creates the user and sets a protected cookie", async () => {
    const res = await register(valid);
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ email: "asha@example.com", role: "jobseeker" });
    expect(res.body.data.passwordHash).toBeUndefined();
    expect(res.headers["set-cookie"][0]).toMatch(/^token=.+HttpOnly; SameSite=Lax/);
  });

  test("stores a hash, not the password", async () => {
    const user = await User.findOne({ email: "asha@example.com" }).select("+passwordHash");
    expect(user.passwordHash).toMatch(/^\$2b\$10\$/);
  });

  test("rejects a repeated email, even with different letter case", async () => {
    const res = await register({ ...valid, email: "ASHA@example.com" });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
  });

  test.each([
    ["short password", { password: "short" }, "password"],
    ["password over 72 bytes", { password: "a".repeat(73) }, "password"],
    ["invalid email", { email: "nope" }, "email"],
    ["admin role", { role: "admin" }, "role"],
    ["recruiter without company", { role: "recruiter" }, "companyName"],
  ])("rejects: %s", async (_name, change, field) => {
    const res = await register({ ...valid, email: "new@example.com", ...change });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field)).toContain(field);
  });
});

describe("login and logout", () => {
  test("accepts the correct password", async () => {
    const res = await login({ email: valid.email, password: valid.password });
    expect(res.status).toBe(200);
    expect(res.body.data.passwordHash).toBeUndefined();
  });

  test("gives the same answer for a wrong password and an unknown email", async () => {
    const wrong = await login({ email: valid.email, password: "WrongPass1" });
    const unknown = await login({ email: "nobody@example.com", password: "WrongPass1" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
  });

  test("blocks NoSQL injection", async () => {
    const res = await login({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
  });

  test("logout ends the session in the browser", async () => {
    const { agent } = await signUp("jobseeker");
    expect((await agent.get(`${API}/auth/me`)).status).toBe(200);
    await agent.post(`${API}/auth/logout`);
    expect((await agent.get(`${API}/auth/me`)).status).toBe(401);
  });

  test("limits repeated wrong passwords", async () => {
    const attempt = { email: "target@example.com", password: "WrongPass1" };
    for (let i = 0; i < 10; i += 1) expect((await login(attempt)).status).toBe(401);
    expect((await login(attempt)).status).toBe(429);
  });
});

describe("token checks", () => {
  const me = (token) => request(app).get(`${API}/auth/me`).set("Cookie", `token=${token}`);

  test("rejects missing, fake, wrongly signed and expired tokens", async () => {
    const { user } = await signUp("jobseeker");
    const wrongKey = jwt.sign({ sub: user.id }, "another-secret");
    const expired = jwt.sign({ sub: user.id }, "test-secret", { expiresIn: -10 });
    expect((await request(app).get(`${API}/auth/me`)).status).toBe(401);
    expect((await me("fake")).status).toBe(401);
    expect((await me(wrongKey)).status).toBe(401);
    expect((await me(expired)).status).toBe(401);
  });

  test("a blocked user loses access at once", async () => {
    const { agent, account, user } = await signUp("jobseeker");
    await User.updateOne({ _id: user.id }, { isActive: false });
    expect((await agent.get(`${API}/auth/me`)).status).toBe(401);
    expect((await login(account)).status).toBe(403);
  });
});
