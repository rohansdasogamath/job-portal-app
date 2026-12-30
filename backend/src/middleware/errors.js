import { AppError } from "../utils/AppError.js";

export function notFound(req) {
  throw new AppError(404, "ROUTE_NOT_FOUND", `${req.method} ${req.path} does not exist`);
}

// Turns errors from libraries into our own error format.
function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err.code === 11000) {
    // MongoDB's code for "a unique index already has this value"
    return err.keyPattern?.email
      ? new AppError(409, "EMAIL_TAKEN", "This email is already registered")
      : new AppError(409, "DUPLICATE_APPLICATION", "You have already applied for this job");
  }
  if (err.type === "entity.parse.failed") {
    return new AppError(400, "INVALID_JSON", "The request body is not valid JSON");
  }
  if (err.type === "entity.too.large") {
    return new AppError(413, "BODY_TOO_LARGE", "The request is too large");
  }
  return null;
}

// Express knows this is an error handler because it has 4 parameters.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let error = toAppError(err);
  if (!error) {
    console.error(err); // full details for us, in the logs only
    error = new AppError(500, "SERVER_ERROR", "Something went wrong. Please try again");
  }
  const { status, code, message, details } = error;
  res.status(status).json({ success: false, error: { code, message, details } });
}
