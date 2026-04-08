const AppError = require('../utils/appError');

const notFound = (request, response, next) => {
  next(new AppError(`Route ${request.originalUrl} not found.`, 404));
};

module.exports = notFound;
