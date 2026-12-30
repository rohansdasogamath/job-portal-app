import { Link } from "react-router";

const STYLES = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-line bg-white hover:border-brand hover:text-brand",
  danger: "border border-line bg-white text-danger hover:border-danger hover:bg-danger-soft",
};

// Shows a link when "to" is given, otherwise a button.
export function Button({ to, variant = "primary", className = "", ...props }) {
  const classes = `inline-flex min-h-10 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${STYLES[variant]} ${className}`;
  if (to) return <Link to={to} className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}
