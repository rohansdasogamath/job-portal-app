import { Link, Navigate, useLocation, useSearchParams } from "react-router";
import { Button } from "../components/Button.jsx";
import { ErrorMessage } from "../components/Feedback.jsx";
import { Field } from "../components/Field.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useForm } from "../hooks/useForm.js";
import { homeFor } from "../utils/labels.js";

const ROLES = [
  ["jobseeker", "Find a job"],
  ["recruiter", "Hire people"],
];

export function Register() {
  const { user, register } = useAuth();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const { values, field, error, sending, handleSubmit } = useForm(
    {
      role: params.get("role") === "recruiter" ? "recruiter" : "jobseeker",
      name: "",
      companyName: "",
      email: "",
      password: "",
    },
    register
  );

  if (user) return <Navigate to={state?.from ?? homeFor(user)} replace />;

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-3xl">Create your account</h1>
      <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
        {error && <ErrorMessage error={error} />}
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">I want to</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map(([value, label]) => (
              <label
                key={value}
                className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-medium has-checked:border-brand has-checked:bg-brand-soft"
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={values.role === value}
                  onChange={field("role").onChange}
                  className="accent-brand"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Full name" autoComplete="name" required {...field("name")} />
        {values.role === "recruiter" && (
          <Field
            label="Company name"
            autoComplete="organization"
            required
            {...field("companyName")}
          />
        )}
        <Field label="Email" type="email" autoComplete="email" required {...field("email")} />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          minLength={8}
          required
          {...field("password")}
        />
        <Button type="submit" disabled={sending}>
          {sending ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already registered?{" "}
        <Link to="/login" state={state} className="font-semibold text-brand hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
