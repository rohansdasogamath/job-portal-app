import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.js";

// Usage: const { user, login, logout } = useAuth();
export const useAuth = () => useContext(AuthContext);
