// An error we expect, with a safe message for the user.
// Example: throw new AppError(404, "JOB_NOT_FOUND", "Job not found")
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
