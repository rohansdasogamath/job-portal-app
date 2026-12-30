import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../components/Button.jsx";
import { Empty, ErrorMessage, Loading } from "../components/Feedback.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { deleteJob, getMyJobs, updateJob } from "../services/jobService.js";
import { formatDate } from "../utils/labels.js";

export function ManageJobs() {
  const { data: jobs, error, loading, retry, setData } = useFetch(getMyJobs);

  const replaceJob = (changed) =>
    setData(jobs.map((job) => (job.id === changed.id ? { ...job, ...changed } : job)));
  const removeJob = (id) => setData(jobs.filter((job) => job.id !== id));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">My jobs</h1>
        <Button to="/recruiter/jobs/new">Post a job</Button>
      </div>
      <div className="mt-6 grid gap-4">
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage error={error} onRetry={retry} />
        ) : jobs.length === 0 ? (
          <Empty title="You have not posted a job yet">
            Post your first job to start receiving applications.
          </Empty>
        ) : (
          jobs.map((job) => (
            <JobRow key={job.id} job={job} onChange={replaceJob} onRemove={removeJob} />
          ))
        )}
      </div>
    </>
  );
}

function JobRow({ job, onChange, onRemove }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const isOpen = job.status === "open";

  async function run(action) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  const toggleStatus = () =>
    run(async () => onChange(await updateJob(job.id, { status: isOpen ? "closed" : "open" })));

  const handleDelete = () => {
    if (!window.confirm(`Delete "${job.title}"? This cannot be undone.`)) return;
    run(async () => {
      await deleteJob(job.id);
      onRemove(job.id);
    });
  };

  return (
    <article className="rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg">
            <Link to={`/jobs/${job.id}`} className="hover:text-brand hover:underline">
              {job.title}
            </Link>
          </h2>
          <p className="mt-1 text-muted">
            {job.location} · Posted {formatDate(job.createdAt)}
          </p>
        </div>
        <span
          className={`rounded-md px-2.5 py-1 text-sm font-semibold ${isOpen ? "bg-brand-soft text-brand" : "bg-slate-100 text-slate-700"}`}
        >
          {isOpen ? "Open" : "Closed"}
        </span>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button to={`/recruiter/jobs/${job.id}/applicants`}>
          Applicants ({job.applicantCount})
        </Button>
        <Button to={`/recruiter/jobs/${job.id}/edit`} variant="secondary">
          Edit
        </Button>
        <Button variant="secondary" disabled={busy} onClick={toggleStatus}>
          {isOpen ? "Close job" : "Reopen job"}
        </Button>
        {job.applicantCount === 0 && (
          <Button variant="danger" disabled={busy} onClick={handleDelete}>
            Delete
          </Button>
        )}
      </div>
      {error && (
        <div className="mt-4">
          <ErrorMessage error={error} />
        </div>
      )}
    </article>
  );
}
