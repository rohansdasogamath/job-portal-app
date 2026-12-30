import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { Button } from "../components/Button.jsx";
import { Empty, ErrorMessage, Loading } from "../components/Feedback.jsx";
import { Field } from "../components/Field.jsx";
import { JobCard } from "../components/JobCard.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { searchJobs } from "../services/jobService.js";
import { EMPLOYMENT_TYPES } from "../utils/labels.js";

const FILTERS = ["keyword", "location", "type", "experience"];

export function Jobs() {
  // The filters live in the URL, so a search can be refreshed, shared or bookmarked.
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const { data, error, loading, retry } = useFetch(
    useCallback(() => searchJobs(Object.fromEntries(new URLSearchParams(query))), [query])
  );

  function handleSearch(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    const filled = FILTERS.map((name) => [name, form.get(name).trim()]).filter(([, v]) => v);
    setParams(filled); // changes the URL, which starts a new search from page 1
  }

  function changePage(page) {
    setParams({ ...Object.fromEntries(params), page });
    window.scrollTo(0, 0);
  }

  return (
    <>
      <h1 className="text-3xl">Find jobs</h1>
      {/* The key resets the inputs when the URL changes, for example with the Back button */}
      <form
        key={query}
        onSubmit={handleSearch}
        className="mt-6 grid items-end gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1fr_1fr_auto]"
      >
        <Field
          label="Keyword"
          name="keyword"
          type="search"
          placeholder="Title, skill or company"
          defaultValue={params.get("keyword") ?? ""}
        />
        <Field label="Location" name="location" defaultValue={params.get("location") ?? ""} />
        <Field as="select" label="Job type" name="type" defaultValue={params.get("type") ?? ""}>
          <option value="">Any</option>
          {Object.entries(EMPLOYMENT_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
        <Field
          as="select"
          label="My experience"
          name="experience"
          defaultValue={params.get("experience") ?? ""}
        >
          <option value="">Any</option>
          <option value="0">Fresher</option>
          <option value="1">1 year</option>
          <option value="2">2 years</option>
          <option value="3">3 years</option>
          <option value="5">5 years</option>
          <option value="10">10 years</option>
        </Field>
        <Button type="submit">Search</Button>
      </form>

      <div className="mt-8">
        {loading ? (
          <Loading text="Finding jobs…" />
        ) : error ? (
          <ErrorMessage error={error} onRetry={retry} />
        ) : data.data.length === 0 ? (
          <Empty title="No jobs match your search">
            <p>Try fewer filters or a shorter keyword.</p>
            {query && (
              <Button variant="secondary" className="mt-4" onClick={() => setParams({})}>
                Clear filters
              </Button>
            )}
          </Empty>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted" role="status">
              {data.meta.total} {data.meta.total === 1 ? "job" : "jobs"} found
            </p>
            <div className="grid gap-4">
              {data.data.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
            <Pagination
              page={data.meta.page}
              totalPages={data.meta.totalPages}
              onChange={changePage}
            />
          </>
        )}
      </div>
    </>
  );
}
