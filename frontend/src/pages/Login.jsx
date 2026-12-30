import { Link, Navigate, useLocation } from "react-router";
import { Button } from "../components/Button.jsx";
import { ErrorMessage } from "../components/Feedback.jsx";
import { Field } from "../components/Field.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useForm } from "../hooks/useForm.js";
import { homeFor } from "../utils/labels.js";

export function Login() {
  const { user, login } = useAuth();
  const { state } = useLocation(); // set when a protected page sent the visitor here
  const { field, error, sending, handleSubmit } = useForm({ email: "", password: "" }, login);

  // After a successful login "user" changes, this runs again and we leave the page.
  if (user) return <Navigate to={state?.from ?? homeFor(user)} replace />;

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-3xl">Log in</h1>
      <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
        {error && <ErrorMessage error={error} />}
        <Field label="Email" type="email" autoComplete="email" required {...field("email")} />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          {...field("password")}
        />
        <Button type="submit" disabled={sending}>
          {sending ? "Logging in…" : "Log in"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        New here?{" "}
        <Link to="/register" state={state} className="font-semibold text-brand hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
