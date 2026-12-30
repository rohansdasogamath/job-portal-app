import { STATUS_LABELS } from "../utils/labels.js";

const COLOURS = {
  applied: "bg-slate-100 text-slate-700",
  under_review: "bg-amber-100 text-amber-900",
  shortlisted: "bg-sky-100 text-sky-900",
  interview_scheduled: "bg-violet-100 text-violet-900",
  selected: "bg-brand-soft text-brand",
  rejected: "bg-danger-soft text-danger",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block rounded-md px-2.5 py-1 text-sm font-semibold whitespace-nowrap ${COLOURS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const PATH = ["applied", "under_review", "shortlisted", "interview_scheduled", "selected"];

// The five stages as a progress line. The last stage becomes "Rejected" if that happened.
export function StatusSteps({ history }) {
  const reached = new Set(history.map((step) => step.status));
  const stages = reached.has("rejected")
    ? [...PATH.filter((status) => reached.has(status)), "rejected"]
    : PATH;
  return (
    <ol className="mt-5 flex gap-1.5">
      {stages.map((status) => (
        <li key={status} className="flex-1">
          <span
            className={`block h-1.5 rounded-full ${
              !reached.has(status) ? "bg-line" : status === "rejected" ? "bg-danger" : "bg-brand"
            }`}
          />
          <span
            className={`sr-only text-xs sm:not-sr-only sm:mt-2 sm:block ${reached.has(status) ? "font-medium" : "text-muted"}`}
          >
            {STATUS_LABELS[status]}
          </span>
        </li>
      ))}
    </ol>
  );
}
