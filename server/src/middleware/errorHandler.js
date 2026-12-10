const ApiError = require('../utils/ApiError');

function errorHandler(err, req, res, next) {
  // 1. Our own expected errors
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ error: err.message, details: err.details });
  }

  // 2. Mongoose validation errors (bad field values)
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'Validation failed', details });
  }

  // 3. Mongoose cast errors (e.g. a string where a number is expected)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  // 4. Duplicate key (unique index violated)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ error: `${field} already exists` });
  }

  // 5. Bad JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  // 6. Anything else is a bug: log it, hide the details from the client
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;