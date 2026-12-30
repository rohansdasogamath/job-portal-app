import { Link } from "react-router";
import { EMPLOYMENT_TYPES, experienceLabel, formatDate } from "../utils/labels.js";

export function JobCard({ job }) {
  return (
    <article className="relative rounded-xl border border-line bg-white p-5 transition-colors hover:border-brand">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-lg">
          {/* after:inset-0 stretches the link, so the whole card can be clicked */}
          <Link to={`/jobs/${job.id}`} className="after:absolute after:inset-0">
            {job.title}
          </Link>
        </h3>
        <time dateTime={job.createdAt} className="text-sm text-muted">
          {formatDate(job.createdAt)}
        </time>
      </div>
      <p className="mt-1 text-muted">
        {job.companyName} · {job.location}
      </p>
      <p className="mt-3 text-sm font-medium text-brand">
        {EMPLOYMENT_TYPES[job.employmentType]} · {experienceLabel(job.minExperience)}
      </p>
      <Skills skills={job.skills} className="mt-3" />
    </article>
  );
}

export function Skills({ skills, className = "" }) {
  if (skills.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Skills">
      {skills.map((skill) => (
        <li key={skill} className="rounded-md bg-paper px-2 py-1 text-sm text-muted">
          {skill}
        </li>
      ))}
    </ul>
  );
}
