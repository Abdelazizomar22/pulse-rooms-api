const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const AppError = require('../utils/appError');
const { findUserById } = require('../models/userModel');

const protect = asyncHandler(async (request, response, next) => {
  const authorizationHeader = request.headers.authorization;

  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required.', 401);
  }

  const token = authorizationHeader.split(' ')[1];
  const decodedToken = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  const user = await findUserById(decodedToken.sub);

  if (!user) {
    throw new AppError('User no longer exists.', 401);
  }

  request.user = user;
  next();
});

const restrictTo = (...roles) => {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }

    next();
  };
};

module.exports = {
  protect,
  restrictTo
};
