import { AppError } from "../utils/AppError.js";

// Example: validate({ params: idParams, body: statusBody })
// Clean values are placed in req.valid, and controllers use only those.
export function validate(schemas) {
  return (req, res, next) => {
    req.valid = {};
    const details = [];
    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part] ?? {});
      if (result.success) {
        req.valid[part] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({ field: issue.path.join(".") || part, message: issue.message });
        }
      }
    }
    if (details.length > 0) {
      throw new AppError(400, "VALIDATION_ERROR", "Please check the highlighted fields", details);
    }
    next();
  };
}
