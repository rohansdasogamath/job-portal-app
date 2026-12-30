import { useCallback, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { StatusBadge } from "../components/ApplicationStatus.jsx";
import { Button } from "../components/Button.jsx";
import { ErrorMessage, Loading } from "../components/Feedback.jsx";
import { Field } from "../components/Field.jsx";
import { Skills } from "../components/JobCard.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useFetch } from "../hooks/useFetch.js";
import { useForm } from "../hooks/useForm.js";
import { applyToJob, getMyApplications } from "../services/applicationService.js";
import { getJob } from "../services/jobService.js";
import { EMPLOYMENT_TYPES, experienceLabel, formatDate } from "../utils/labels.js";

export function JobDetails() {
  const { id } = useParams(); // the :id part of the URL
  const { user, checking } = useAuth();
  const { data: job, error, loading, retry } = useFetch(useCallback(() => getJob(id), [id]));

  if (loading || checking) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={error.status >= 500 ? retry : undefined} />;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <article>
        <Link to="/jobs" className="text-sm font-semibold text-brand hover:underline">
          All jobs
        </Link>
        <h1 className="mt-4 text-3xl sm:text-4xl">{job.title}</h1>
        <p className="mt-2 text-lg text-muted">
          {job.companyName} · {job.location}
        </p>
        <p className="mt-4 font-medium text-brand">
          {EMPLOYMENT_TYPES[job.employmentType]} · {experienceLabel(job.minExperience)}
        </p>
        <Skills skills={job.skills} className="mt-4" />
        <h2 className="mt-8 text-xl">About this job</h2>
        <p className="mt-3 max-w-prose leading-relaxed break-words whitespace-pre-line">
          {job.description}
        </p>
        <p className="mt-8 text-sm text-muted">Posted {formatDate(job.createdAt)}</p>
      </article>
      <aside className="h-fit rounded-xl border border-line bg-white p-5">
        <ApplyPanel job={job} user={user} />
      </aside>
    </div>
  );
}

// Decides what this visitor can do with this job.
function ApplyPanel({ job, user }) {
  const { pathname } = useLocation();

  if (user?.role === "jobseeker") return <JobSeekerPanel job={job} />;
  if (user?.id === job.recruiter) {
    return (
      <>
        <h2 className="text-lg">This is your job</h2>
        <Button to={`/recruiter/jobs/${job.id}/applicants`} className="mt-4 w-full">
          View applicants
        </Button>
      </>
    );
  }
  if (user) return <p className="text-muted">Only job seeker accounts can apply.</p>;
  if (job.status === "closed") return <Closed />;
  return (
    <>
      <h2 className="text-lg">Interested?</h2>
      <p className="mt-1 text-muted">Log in as a job seeker to apply.</p>
      <Button to="/login" state={{ from: pathname }} className="mt-4 w-full">
        Log in to apply
      </Button>
    </>
  );
}

function JobSeekerPanel({ job }) {
  const { data, error, loading, retry } = useFetch(getMyApplications);
  const [sent, setSent] = useState(null);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={retry} />;

  const application = sent ?? data.find((item) => item.job?.id === job.id);
  if (application) {
    return (
      <div role="status">
        <h2 className="text-lg">You applied on {formatDate(application.createdAt)}</h2>
        <p className="mt-3">
          <StatusBadge status={application.status} />
        </p>
        <Button to="/applications" variant="secondary" className="mt-4 w-full">
          View my applications
        </Button>
      </div>
    );
  }
  if (job.status === "closed") return <Closed />;
  return <ApplyForm jobId={job.id} onSent={setSent} />;
}

function ApplyForm({ jobId, onSent }) {
  const { field, error, sending, handleSubmit } = useForm(
    { coverLetter: "" },
    async ({ coverLetter }) => onSent(await applyToJob(jobId, coverLetter))
  );
  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <h2 className="text-lg">Apply for this job</h2>
      {error && <ErrorMessage error={error} />}
      <Field
        as="textarea"
        label="Cover letter (optional)"
        rows={6}
        maxLength={2000}
        {...field("coverLetter")}
      />
      <Button type="submit" disabled={sending}>
        {sending ? "Sending…" : "Send application"}
      </Button>
    </form>
  );
}

function Closed() {
  return <p className="text-muted">This job is no longer accepting applications.</p>;
}
