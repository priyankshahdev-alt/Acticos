export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}
