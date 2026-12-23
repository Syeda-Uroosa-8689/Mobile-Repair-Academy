import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong on the server.';
  let details = err.details;

  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 5 MB or smaller.' : `Upload error: ${err.message}`;
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'The requested record could not be found.';
  } else if (err.name === 'ValidationError') {
    status = 422;
    details = Object.values(err.errors).map((item) => ({ field: item.path, message: item.message }));
    message = details[0]?.message || 'Validation failed.';
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    message = field === 'transactionId'
      ? 'This transaction ID / UTR has already been submitted.'
      : `A record with this ${field || 'value'} already exists.`;
  }

  if (status >= 500) console.error('[server error]', err);

  res.status(status).json({
    success: false,
    message: status >= 500 && env.nodeEnv === 'production' ? 'Something went wrong on the server.' : message,
    ...(details ? { errors: details } : {}),
    ...(env.nodeEnv !== 'production' && status >= 500 ? { stack: err.stack } : {})
  });
}
