import { Button } from "./Button.jsx";

// What a page shows while loading, after an error, or with no data.

export function Loading({ text = "Loading…" }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-muted">
      <span className="size-5 animate-spin rounded-full border-2 border-line border-t-brand motion-reduce:animate-none" />
      {text}
    </div>
  );
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div role="alert" className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
      <p>{error.message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="rounded-xl border border-dashed border-line px-6 py-14 text-center">
      <h2 className="text-lg">{title}</h2>
      <div className="mx-auto mt-2 max-w-sm text-muted">{children}</div>
    </div>
  );
}
