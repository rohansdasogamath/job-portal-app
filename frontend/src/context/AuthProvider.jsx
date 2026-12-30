import { useEffect, useState } from "react";
import * as authService from "../services/authService.js";
import { AuthContext } from "./AuthContext.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  // Runs once when the website opens. JavaScript cannot read the login cookie,
  // so we ask the backend who we are. This keeps you logged in after a refresh.
  useEffect(() => {
    authService
      .getCurrentUser()
      .then(setUser)
      .catch(() => {}) // not logged in: that is fine
      .finally(() => setChecking(false));
  }, []);

  async function login(form) {
    const loggedIn = await authService.login(form);
    setUser(loggedIn);
    return loggedIn;
  }

  async function register(form) {
    const created = await authService.register(form);
    setUser(created);
    return created;
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  return (
    <AuthContext value={{ user, checking, login, register, logout }}>{children}</AuthContext>
  );
}
