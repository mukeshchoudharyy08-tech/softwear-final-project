class AppError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const payload = {
    error: err.message || 'Internal server error',
    statusCode,
  };
  if (err.details) {
    payload.details = err.details;
  }
  if (statusCode >= 500) {
    console.error('[WikiMove Error]', err);
  }
  res.status(statusCode).json(payload);
}

module.exports = {
  AppError,
  asyncHandler,
  errorHandler,
};
