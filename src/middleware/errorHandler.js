const errorHandler = (error, request, response, next) => {
  const statusCode = error.statusCode || 500;
  const message = error.isOperational ? error.message : 'Something went wrong. Please try again later.';

  response.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
