const dotenv = require('dotenv');
const http = require('http');

dotenv.config();

const app = require('./app');
const validateEnvironment = require('./config/env');
const { initializeDatabase } = require('./config/database');
const { initializeWebSocketServer } = require('./services/websocketService');

const startServer = async () => {
  try {
    const environment = validateEnvironment();

    await initializeDatabase(environment.databaseUrl);

    const server = http.createServer(app);
    initializeWebSocketServer(server);

    server.listen(environment.port, () => {
      console.log(`${environment.appName} is running on port ${environment.port} in ${environment.nodeEnv} mode.`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
