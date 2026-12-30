import { Navigate, Outlet, useLocation } from "react-router";
import { Loading } from "../components/Feedback.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { homeFor } from "../utils/labels.js";

// Shows the page only to the right role. This is for convenience, not security:
// the backend checks every request again.
export function ProtectedRoute({ role }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <Loading />; // do not redirect before we know who it is
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}
