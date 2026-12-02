const AppError = require('../errors/AppError');

function resolveDuplicateKeyError(err) {
  const keyPattern = err.keyPattern || {};
  if (keyPattern.email) {
    return new AppError('Email is already registered', 409);
  }
  if (keyPattern.doctorId || keyPattern.date || keyPattern.time) {
    return new AppError('Slot already booked', 409);
  }
  return new AppError('Resource already exists', 409);
}

function normalizeError(err) {
  if (err instanceof AppError) {
    return err;
  }

  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return new AppError('Invalid JSON payload', 400);
  }

  if (err.name === 'ValidationError') {
    const firstIssue = Object.values(err.errors || {})[0];
    return new AppError(firstIssue ? firstIssue.message : 'Validation failed', 400);
  }

  if (err.name === 'CastError') {
    return new AppError('Invalid identifier format', 400);
  }

  if (err.code === 11000) {
    return resolveDuplicateKeyError(err);
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return new AppError('Invalid or expired token', 401);
  }

  return null;
}

/**
 * Central Express error-handling middleware returning `{ error }` JSON payloads.
 */
function errorHandler(err, _req, res, _next) {
  const operational = normalizeError(err);
  if (operational) {
    return res.status(operational.statusCode).json({ error: operational.message });
  }

  return res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;
