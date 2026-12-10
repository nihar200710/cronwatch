class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;      // optional, e.g. a list of validation problems
    this.isOperational = true;   // marks "expected" errors, not crashes
  }
}

module.exports = ApiError;