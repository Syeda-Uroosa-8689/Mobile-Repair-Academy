import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

/** Runs after express-validator chains in a route and returns a consistent 422 response. */
export function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const details = result.array().map((error) => ({ field: error.path, message: error.msg }));
  next(new ApiError(422, details[0]?.message || 'Please check the submitted information.', details));
}
