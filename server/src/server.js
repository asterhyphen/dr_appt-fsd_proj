const env = require('./config/env');
const { connectDB } = require('./config/db');
const createApp = require('./app');

async function startServer() {
  try {
    await connectDB(env.mongoUri);
    const app = createApp();
    app.listen(env.port, () => {
      console.log(`DrAppt server listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
