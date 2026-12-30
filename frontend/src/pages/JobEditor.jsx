import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { Button } from "../components/Button.jsx";
import { ErrorMessage, Loading } from "../components/Feedback.jsx";
import { Field } from "../components/Field.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { useForm } from "../hooks/useForm.js";
import { createJob, getJob, updateJob } from "../services/jobService.js";
import { EMPLOYMENT_TYPES } from "../utils/labels.js";

const NEW_JOB = {
  title: "",
  location: "",
  employmentType: "full-time",
  minExperience: 0,
  skills: [],
  description: "",
};

export function CreateJob() {
  return (
    <>
      <h1 className="text-3xl">Post a job</h1>
      <JobForm job={NEW_JOB} onSave={createJob} submitLabel="Post job" />
    </>
  );
}

export function EditJob() {
  const { id } = useParams();
  const { data: job, error, loading, retry } = useFetch(useCallback(() => getJob(id), [id]));

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={retry} />;
  return (
    <>
      <h1 className="text-3xl">Edit job</h1>
      <JobForm
        job={job}
        onSave={(changes) => updateJob(id, changes)}
        submitLabel="Save changes"
      />
    </>
  );
}

// Creating and editing use the same form.
function JobForm({ job, onSave, submitLabel }) {
  const navigate = useNavigate();
  const { field, error, sending, handleSubmit } = useForm(
    {
      title: job.title,
      location: job.location,
      employmentType: job.employmentType,
      minExperience: String(job.minExperience),
      skills: job.skills.join(", "),
      description: job.description,
    },
    async (values) => {
      await onSave({
        ...values,
        minExperience: Number(values.minExperience),
        skills: values.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
      navigate("/recruiter/jobs");
    }
  );
  // A problem with one skill is reported as "skills.0", so we look for any of them
  const skillsError = Object.entries(error?.fields ?? {}).find(([name]) =>
    name.startsWith("skills")
  )?.[1];

  return (
    <form onSubmit={handleSubmit} className="mt-6 grid max-w-2xl gap-5 sm:grid-cols-2">
      {error && (
        <div className="sm:col-span-2">
          <ErrorMessage error={error} />
        </div>
      )}
      <Field
        label="Job title"
        required
        maxLength={120}
        className="sm:col-span-2"
        {...field("title")}
      />
      <Field label="Location" required maxLength={80} {...field("location")} />
      <Field as="select" label="Job type" {...field("employmentType")}>
        {Object.entries(EMPLOYMENT_TYPES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Field>
      <Field
        label="Minimum experience (years)"
        type="number"
        min={0}
        max={40}
        required
        hint="Use 0 for freshers"
        {...field("minExperience")}
      />
      <Field
        label="Skills"
        hint="Separate with commas"
        {...field("skills")}
        error={skillsError}
      />
      <Field
        as="textarea"
        label="Description"
        rows={10}
        required
        minLength={20}
        maxLength={5000}
        className="sm:col-span-2"
        {...field("description")}
      />
      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit" disabled={sending}>
          {sending ? "Saving…" : submitLabel}
        </Button>
        <Button to="/recruiter/jobs" variant="secondary">
          Cancel
        </Button>
      </div>
    </form>
  );
}
