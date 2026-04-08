const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const sanitizeUser = require('../utils/sanitizeUser');
const { createAccessToken, createRefreshToken, hashToken } = require('../utils/tokens');
const { createUser, countUsers, findUserByEmail, findUserById } = require('../models/userModel');
const {
  createRefreshTokenRecord,
  findValidRefreshToken,
  revokeRefreshToken,
  deleteRefreshTokenById
} = require('../models/refreshTokenModel');

const createSession = async (user) => {
  const accessToken = createAccessToken({ sub: String(user.id), role: user.role });
  const refreshToken = createRefreshToken({ sub: String(user.id) });
  const decodedRefreshToken = jwt.decode(refreshToken);

  await createRefreshTokenRecord({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(decodedRefreshToken.exp * 1000)
  });

  return {
    accessToken,
    refreshToken,
    user: sanitizeUser(user)
  };
};

const registerUser = async ({ name, email, password }) => {
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, Number(process.env.BCRYPT_SALT_ROUNDS));
  const usersCount = await countUsers();
  const role = usersCount === 0 ? 'admin' : 'member';
  const user = await createUser({ name, email, passwordHash, role });

  return createSession(user);
};

const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordCorrect) {
    throw new AppError('Invalid email or password.', 401);
  }

  return createSession(user);
};

const refreshUserSession = async (refreshToken) => {
  const decodedToken = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const tokenRecord = await findValidRefreshToken({
    userId: Number(decodedToken.sub),
    tokenHash: hashToken(refreshToken)
  });

  if (!tokenRecord) {
    throw new AppError('Refresh token is invalid or expired.', 401);
  }

  const user = await findUserById(Number(decodedToken.sub));

  if (!user) {
    throw new AppError('User no longer exists.', 401);
  }

  await deleteRefreshTokenById(tokenRecord.id);

  return createSession(user);
};

const logoutUser = async (refreshToken) => {
  await revokeRefreshToken(hashToken(refreshToken));
};

const getCurrentUser = async (userId) => {
  const user = await findUserById(Number(userId));

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return sanitizeUser(user);
};

module.exports = {
  registerUser,
  loginUser,
  refreshUserSession,
  logoutUser,
  getCurrentUser
};
