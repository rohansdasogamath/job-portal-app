import { Button } from "../components/Button.jsx";

export function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl">Page not found</h1>
      <p className="mt-2 text-muted">The address may be wrong, or the page was moved.</p>
      <Button to="/" className="mt-6">
        Go to the home page
      </Button>
    </div>
  );
}
