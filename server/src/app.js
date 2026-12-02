const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const authRoutes = require('./features/auth/auth.routes');
const doctorsRoutes = require('./features/doctors/doctors.routes');
const appointmentsRoutes = require('./features/appointments/appointments.routes');
const notFoundHandler = require('./shared/middleware/notFoundHandler');
const errorHandler = require('./shared/middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(
    cors({
      origin: [env.clientOrigin, 'http://127.0.0.1:5173']
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/doctors', doctorsRoutes);
  app.use('/api/appointments', appointmentsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
