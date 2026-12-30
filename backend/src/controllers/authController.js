import { env } from "../config/env.js";
import * as authService from "../services/authService.js";
import { sendData } from "../utils/respond.js";

const cookieOptions = () => ({
  httpOnly: true, // JavaScript in the browser cannot read it
  secure: env.isProduction, // HTTPS only on the live website
  sameSite: "lax", // not sent when another website submits data to us
  path: "/",
});

function startSession(res, user, status) {
  res.cookie("token", authService.createToken(user), {
    ...cookieOptions(),
    maxAge: authService.TOKEN_LIFETIME_SECONDS * 1000,
  });
  sendData(res, user, { status });
}

export async function register(req, res) {
  const user = await authService.registerUser(req.valid.body);
  startSession(res, user, 201);
}

export async function login(req, res) {
  const user = await authService.loginUser(req.valid.body);
  startSession(res, user, 200);
}

export function logout(req, res) {
  res.clearCookie("token", cookieOptions());
  sendData(res, null);
}

export function me(req, res) {
  sendData(res, req.user);
}
