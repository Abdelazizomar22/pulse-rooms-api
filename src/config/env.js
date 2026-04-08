const requiredEnvironmentVariables = [
  'NODE_ENV',
  'PORT',
  'DATABASE_URL',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'JWT_ACCESS_EXPIRES_IN',
  'JWT_REFRESH_EXPIRES_IN',
  'BCRYPT_SALT_ROUNDS',
  'APP_NAME',
  'CLIENT_URL'
];

const validateEnvironment = () => {
  const missingVariables = requiredEnvironmentVariables.filter((variableName) => !process.env[variableName]);

  if (missingVariables.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVariables.join(', ')}`);
  }

  const port = Number(process.env.PORT);
  const bcryptSaltRounds = Number(process.env.BCRYPT_SALT_ROUNDS);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT must be a positive integer.');
  }

  if (!Number.isInteger(bcryptSaltRounds) || bcryptSaltRounds < 12) {
    throw new Error('BCRYPT_SALT_ROUNDS must be an integer greater than or equal to 12.');
  }

  return {
    nodeEnv: process.env.NODE_ENV,
    port,
    databaseUrl: process.env.DATABASE_URL,
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
    bcryptSaltRounds,
    appName: process.env.APP_NAME,
    clientUrl: process.env.CLIENT_URL
  };
};

module.exports = validateEnvironment;
