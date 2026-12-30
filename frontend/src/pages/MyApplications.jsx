import { Link } from "react-router";
import { StatusBadge, StatusSteps } from "../components/ApplicationStatus.jsx";
import { Button } from "../components/Button.jsx";
import { Empty, ErrorMessage, Loading } from "../components/Feedback.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { getMyApplications } from "../services/applicationService.js";
import { formatDate } from "../utils/labels.js";

export function MyApplications() {
  const { data, error, loading, retry } = useFetch(getMyApplications);

  return (
    <>
      <h1 className="text-3xl">My applications</h1>
      <div className="mt-6 grid gap-4">
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage error={error} onRetry={retry} />
        ) : data.length === 0 ? (
          <Empty title="You have not applied yet">
            <p>Each application and its progress will appear here.</p>
            <Button to="/jobs" className="mt-4">
              Find jobs
            </Button>
          </Empty>
        ) : (
          data.map((application) => (
            <ApplicationCard key={application.id} application={application} />
          ))
        )}
      </div>
    </>
  );
}

function ApplicationCard({ application }) {
  const { job, status, statusHistory, createdAt } = application;
  return (
    <article className="rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg">
            {job ? (
              <Link to={`/jobs/${job.id}`} className="hover:text-brand hover:underline">
                {job.title}
              </Link>
            ) : (
              "This job was removed"
            )}
          </h2>
          <p className="mt-1 text-muted">
            {job && `${job.companyName} · `}Applied {formatDate(createdAt)}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>
      <StatusSteps history={statusHistory} />
    </article>
  );
}
