const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/authService');

const register = asyncHandler(async (request, response) => {
  const result = await authService.registerUser(request.body);

  response.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: result
  });
});

const login = asyncHandler(async (request, response) => {
  const result = await authService.loginUser(request.body);

  response.status(200).json({
    success: true,
    message: 'Login successful.',
    data: result
  });
});

const refreshToken = asyncHandler(async (request, response) => {
  const result = await authService.refreshUserSession(request.body.refreshToken);

  response.status(200).json({
    success: true,
    message: 'Tokens refreshed successfully.',
    data: result
  });
});

const logout = asyncHandler(async (request, response) => {
  await authService.logoutUser(request.body.refreshToken);

  response.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  });
});

const getMe = asyncHandler(async (request, response) => {
  const user = await authService.getCurrentUser(request.user.id);

  response.status(200).json({
    success: true,
    data: { user }
  });
});

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getMe
};
