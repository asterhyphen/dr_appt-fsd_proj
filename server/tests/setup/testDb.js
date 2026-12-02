const mongoose = require('mongoose');
const env = require('../../src/config/env');
const { connectDB, disconnectDB } = require('../../src/config/db');
const User = require('../../src/features/auth/auth.model');
const Doctor = require('../../src/features/doctors/doctor.model');
const Appointment = require('../../src/features/appointments/appointment.model');

async function setupTestDb() {
  await connectDB(env.testMongoUri);
  await Promise.all([
    User.syncIndexes(),
    Doctor.syncIndexes(),
    Appointment.syncIndexes()
  ]);
}

async function clearTestDb() {
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
}

async function teardownTestDb() {
  await clearTestDb();
  await disconnectDB();
}

module.exports = {
  setupTestDb,
  clearTestDb,
  teardownTestDb
};
