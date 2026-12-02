const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { seedDoctors } = require('./features/doctors/doctors.seed');

async function runSeed() {
  try {
    await connectDB(env.mongoUri);
    const doctors = await seedDoctors();
    console.log(`Seeded ${doctors.length} doctors into ${env.mongoUri}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

runSeed();
