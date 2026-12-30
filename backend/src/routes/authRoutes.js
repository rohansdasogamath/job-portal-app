import { Router } from "express";
import * as auth from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/security.js";
import { validate } from "../middleware/validate.js";
import { loginBody, registerBody } from "../validators/authValidators.js";

export const authRoutes = Router();

authRoutes.post("/register", validate({ body: registerBody }), auth.register);
authRoutes.post("/login", loginLimiter, validate({ body: loginBody }), auth.login);
authRoutes.post("/logout", auth.logout);
authRoutes.get("/me", authenticate, auth.me);
