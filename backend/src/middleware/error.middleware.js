/**
 * Centralized error handler. Place last in the middleware chain.
 * Controllers should call next(err) on failure rather than handling
 * responses inline, so errors funnel through one place.
 */
function errorHandler(err, req, res, next) {
  console.error(err);

  // Prisma unique constraint violation
  if (err.code === 'P2002') {
    return res.status(409).json({ error: `Duplicate value for: ${err.meta?.target}` });
  }

  // Prisma record not found
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Record not found' });
  }

  const status = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({ error: message });
}

function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` });
}

module.exports = { errorHandler, notFound };
