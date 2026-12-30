import { useCallback } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/Button.jsx";
import { Empty, ErrorMessage, Loading } from "../components/Feedback.jsx";
import { JobCard } from "../components/JobCard.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useFetch } from "../hooks/useFetch.js";
import { searchJobs } from "../services/jobService.js";

export function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading, retry } = useFetch(
    useCallback(() => searchJobs({ limit: 3 }), [])
  );

  function handleSearch(event) {
    event.preventDefault();
    const keyword = new FormData(event.target).get("keyword").trim();
    navigate(keyword ? `/jobs?keyword=${encodeURIComponent(keyword)}` : "/jobs");
  }

  return (
    <>
      <section className="rounded-2xl bg-brand px-6 py-12 text-white sm:px-12 sm:py-16">
        <h1 className="max-w-xl text-4xl sm:text-5xl">Apply once. Always know where you stand.</h1>
        <p className="mt-4 max-w-lg text-lg text-white/80">
          Find a job, send one application and follow each step until there is a decision.
        </p>
        <form onSubmit={handleSearch} className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
          <label htmlFor="hero-search" className="sr-only">
            Job title, skill or company
          </label>
          <input
            id="hero-search"
            name="keyword"
            type="search"
            placeholder="Job title, skill or company"
            className="min-h-12 flex-1 rounded-lg bg-white px-4 text-ink placeholder:text-muted focus-visible:outline-white"
          />
          <button className="min-h-12 rounded-lg bg-ink px-6 font-semibold hover:bg-black focus-visible:outline-white">
            Search jobs
          </button>
        </form>
      </section>

      <section className="mt-12">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="text-2xl">Latest jobs</h2>
          <Link to="/jobs" className="text-sm font-semibold text-brand hover:underline">
            View all
          </Link>
        </div>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage error={error} onRetry={retry} />
        ) : data.data.length === 0 ? (
          <Empty title="No open jobs yet">New jobs will appear here.</Empty>
        ) : (
          <div className="grid gap-4">
            {data.data.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {!user && (
        <section className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          <div>
            <h2 className="text-xl">Hiring?</h2>
            <p className="mt-1 text-muted">Post a job and manage every applicant in one list.</p>
          </div>
          <Button to="/register?role=recruiter" variant="secondary">
            Create a recruiter account
          </Button>
        </section>
      )}
    </>
  );
}
