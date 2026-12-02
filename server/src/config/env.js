const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/drappt',
  testMongoUri: process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/drappt_test',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
};

module.exports = env;
