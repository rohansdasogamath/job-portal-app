import { useCallback, useState } from "react";
import { Link, useParams } from "react-router";
import { StatusBadge, StatusSteps } from "../components/ApplicationStatus.jsx";
import { Button } from "../components/Button.jsx";
import { Empty, ErrorMessage, Loading } from "../components/Feedback.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { getApplicants, updateStatus } from "../services/applicationService.js";
import { formatDate, NEXT_STATUSES } from "../utils/labels.js";

const ACTIONS = {
  under_review: "Start review",
  shortlisted: "Shortlist",
  interview_scheduled: "Mark interview scheduled",
  selected: "Select",
  rejected: "Reject",
};

export function Applicants() {
  const { id } = useParams();
  const { data, error, loading, retry, setData } = useFetch(
    useCallback(() => getApplicants(id), [id])
  );

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={retry} />;

  const replace = (changed) =>
    setData({
      ...data,
      applications: data.applications.map((item) => (item.id === changed.id ? changed : item)),
    });

  return (
    <>
      <Link to="/recruiter/jobs" className="text-sm font-semibold text-brand hover:underline">
        My jobs
      </Link>
      <h1 className="mt-4 text-3xl">Applicants</h1>
      <p className="mt-1 text-lg text-muted">{data.job.title}</p>
      <div className="mt-6 grid gap-4">
        {data.applications.length === 0 ? (
          <Empty title="No applicants yet">People who apply will appear here.</Empty>
        ) : (
          data.applications.map((application) => (
            <ApplicantCard key={application.id} application={application} onChange={replace} />
          ))
        )}
      </div>
    </>
  );
}

function ApplicantCard({ application, onChange }) {
  const { applicant, status, coverLetter, createdAt, statusHistory } = application;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const name = applicant?.name ?? "Deleted account";

  async function moveTo(next) {
    const isFinal = NEXT_STATUSES[next].length === 0;
    if (isFinal && !window.confirm(`${ACTIONS[next]} ${name}? This is final.`)) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await updateStatus(application.id, next));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg break-words">{name}</h2>
          <p className="mt-1 text-muted">
            {applicant && (
              <a href={`mailto:${applicant.email}`} className="break-all hover:text-brand hover:underline">
                {applicant.email}
              </a>
            )}{" "}
            · Applied {formatDate(createdAt)}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>
      <p className="mt-4 max-w-prose break-words whitespace-pre-line">
        {coverLetter || <span className="text-muted">No cover letter</span>}
      </p>
      <StatusSteps history={statusHistory} />
      {NEXT_STATUSES[status].length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {NEXT_STATUSES[status].map((next) => (
            <Button
              key={next}
              variant={next === "rejected" ? "danger" : "primary"}
              disabled={busy}
              onClick={() => moveTo(next)}
            >
              {ACTIONS[next]}
            </Button>
          ))}
        </div>
      )}
      {error && (
        <div className="mt-4">
          <ErrorMessage error={error} />
        </div>
      )}
    </article>
  );
}
