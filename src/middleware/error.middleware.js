const notFoundHandler = (req, res) => {
  res.status(404).json({ error: 'Resource not found' });
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode === 400) {
    return res.status(400).json({
      error: 'Validation error',
      details: err.details && err.details.length ? err.details : [err.message],
    });
  }

  if (statusCode === 401) {
    return res.status(401).json({ error: err.message || 'Unauthorized' });
  }

  if (statusCode === 403) {
    return res.status(403).json({ error: err.message || 'Forbidden: insufficient permissions' });
  }

  if (statusCode === 404) {
    return res.status(404).json({ error: 'Resource not found' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
