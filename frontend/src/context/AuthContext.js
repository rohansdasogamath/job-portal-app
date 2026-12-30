import { createContext } from "react";

// A shared box for the logged-in user. AuthProvider fills it; useAuth reads it.
export const AuthContext = createContext(null);
