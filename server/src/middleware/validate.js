const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

function validateObjectId(paramName = 'id') {
  return (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params[paramName])) {
      return next(new ApiError(400, `Invalid ${paramName}`));
    }
    next();
  };
}

module.exports = { validateObjectId };