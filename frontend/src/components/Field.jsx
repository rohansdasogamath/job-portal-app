import { useId } from "react";

// One labelled form control. Use as="select" or as="textarea" for other kinds.
export function Field({ label, hint, error, as: Control = "input", className = "", ...props }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`block min-h-10 w-full rounded-lg border bg-white px-3 py-2 text-base sm:text-sm ${
          error ? "border-danger" : "border-line hover:border-muted"
        }`}
        {...props}
      />
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "text-danger" : "text-muted"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
