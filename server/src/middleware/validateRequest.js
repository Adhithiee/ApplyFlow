import { AppError } from '../utils/AppError.js';

function formatZodIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.') || 'request',
    message: issue.message,
  }));
}

/**
 * Validate request body and/or query against Zod schemas.
 */
export function validateRequest({ body, query } = {}) {
  return (req, _res, next) => {
    if (body) {
      const result = body.safeParse(req.body);
      if (!result.success) {
        return next(
          new AppError('Validation failed', 400, formatZodIssues(result.error.issues))
        );
      }
      req.body = result.data;
    }

    if (query) {
      const result = query.safeParse(req.query);
      if (!result.success) {
        return next(
          new AppError(
            'Invalid query parameters',
            400,
            formatZodIssues(result.error.issues)
          )
        );
      }
      req.validatedQuery = result.data;
    }

    return next();
  };
}
