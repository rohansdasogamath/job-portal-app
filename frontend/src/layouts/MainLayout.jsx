import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { Button } from "../components/Button.jsx";
import { useAuth } from "../hooks/useAuth.js";

const LINKS = {
  visitor: [["/jobs", "Find jobs"]],
  jobseeker: [
    ["/jobs", "Find jobs"],
    ["/applications", "My applications"],
  ],
  recruiter: [["/recruiter/jobs", "My jobs"]],
};

export function MainLayout() {
  const { user, checking } = useAuth();
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:p-3">
        Skip to content
      </a>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link to="/" className="text-lg font-bold tracking-tight text-brand">
            HireTrack
          </Link>
          <nav aria-label="Main" className="order-last flex w-full gap-5 sm:order-none sm:w-auto">
            {LINKS[user?.role ?? "visitor"].map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `py-1 text-sm font-medium ${isActive ? "text-brand underline decoration-2 underline-offset-8" : "text-muted hover:text-ink"}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {!checking && (user ? <LoggedIn user={user} /> : <LoggedOut />)}
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        {/* The page for the current URL appears here */}
        <Outlet />
      </main>
      <footer className="border-t border-line py-6 text-center text-sm text-muted">
        HireTrack, a portfolio project
      </footer>
    </div>
  );
}

function LoggedOut() {
  return (
    <>
      <Link to="/login" className="px-2 py-2 text-sm font-semibold hover:text-brand">
        Log in
      </Link>
      <Button to="/register">Create account</Button>
    </>
  );
}

function LoggedIn({ user }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      window.alert(error.message);
    }
  }

  return (
    <>
      <span className="max-w-36 truncate text-sm text-muted">{user.name}</span>
      <Button variant="secondary" onClick={handleLogout}>
        Log out
      </Button>
    </>
  );
}
