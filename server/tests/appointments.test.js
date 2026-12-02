const request = require('supertest');
const mongoose = require('mongoose');
const createApp = require('../src/app');
const Doctor = require('../src/features/doctors/doctor.model');
const { seedDoctors } = require('../src/features/doctors/doctors.seed');
const { setupTestDb, clearTestDb, teardownTestDb } = require('./setup/testDb');

const app = createApp();

describe('Appointments API (T5 - T11 and Error Paths)', () => {
  let tokenA;
  let tokenB;
  let doctorId;

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    const seeded = await seedDoctors();
    doctorId = seeded[0]._id.toString();

    const userA = await request(app).post('/api/auth/register').send({
      name: 'Patient Alpha',
      email: 'alpha@example.com',
      password: 'password123'
    });
    tokenA = userA.body.token;

    const userB = await request(app).post('/api/auth/register').send({
      name: 'Patient Beta',
      email: 'beta@example.com',
      password: 'password123'
    });
    tokenB = userB.body.token;
  });

  afterAll(async () => {
    await teardownTestDb();
  });

  test('T5: rejects booking without a token (401)', async () => {
    const res = await request(app).post('/api/appointments').send({
      doctorId,
      date: '2026-12-15',
      time: '10:00'
    });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  test('T6: books a free slot (201)', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        doctorId,
        date: '2026-12-15',
        time: '10:00'
      });

    expect(res.status).toBe(201);
    expect(res.body.appointment).toEqual(
      expect.objectContaining({
        doctorId,
        date: '2026-12-15',
        time: '10:00',
        status: 'booked'
      })
    );
  });

  test('T7: rejects booking an already-taken slot sequentially and simultaneously (409)', async () => {
    const first = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        doctorId,
        date: '2026-12-15',
        time: '11:00'
      });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        doctorId,
        date: '2026-12-15',
        time: '11:00'
      });
    expect(second.status).toBe(409);
    expect(second.body).toEqual({ error: 'Slot already booked' });

    // Simultaneous double-booking race condition on a fresh slot
    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ doctorId, date: '2026-12-16', time: '14:00' }),
      request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ doctorId, date: '2026-12-16', time: '14:00' })
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  test('T8: rejects booking with missing date, time, or invalid fields (400)', async () => {
    const missingDate = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ doctorId, time: '10:00' });
    expect(missingDate.status).toBe(400);

    const missingTime = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ doctorId, date: '2026-12-15' });
    expect(missingTime.status).toBe(400);

    const badDoctorId = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ doctorId: 'invalid', date: '2026-12-15', time: '10:00' });
    expect(badDoctorId.status).toBe(400);

    const invalidSlot = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ doctorId, date: '2026-12-15', time: '23:00' });
    expect(invalidSlot.status).toBe(400);

    const missingDoctor = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        doctorId: new mongoose.Types.ObjectId().toString(),
        date: '2026-12-15',
        time: '10:00'
      });
    expect(missingDoctor.status).toBe(404);
  });

  test('T9: cancels own appointment and makes the slot free again (200)', async () => {
    const booking = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ doctorId, date: '2026-12-17', time: '10:00' });

    const appointmentId = booking.body.appointment.id;

    const cancelRes = await request(app)
      .patch(`/api/appointments/${appointmentId}/cancel`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.appointment.status).toBe('cancelled');

    const slotsRes = await request(app)
      .get(`/api/doctors/${doctorId}/slots?date=2026-12-17`)
      .set('Authorization', `Bearer ${tokenA}`);

    const slot = slotsRes.body.slots.find((s) => s.time === '10:00');
    expect(slot).toEqual({ time: '10:00', status: 'free', available: true });

    // Rebooking the freed slot by another patient must succeed
    const rebook = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ doctorId, date: '2026-12-17', time: '10:00' });
    expect(rebook.status).toBe(201);

    // Cancelling an already cancelled appointment returns 400
    const repeatCancel = await request(app)
      .patch(`/api/appointments/${appointmentId}/cancel`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(repeatCancel.status).toBe(400);
  });

  test('T10: prevents cancelling another user appointment (403) and handles 404/400', async () => {
    const booking = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ doctorId, date: '2026-12-18', time: '10:00' });

    const appointmentId = booking.body.appointment.id;

    const forbiddenRes = await request(app)
      .patch(`/api/appointments/${appointmentId}/cancel`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body).toEqual({ error: expect.any(String) });

    const invalidIdRes = await request(app)
      .patch('/api/appointments/bad-id/cancel')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(invalidIdRes.status).toBe(400);

    const notFoundRes = await request(app)
      .patch(`/api/appointments/${new mongoose.Types.ObjectId().toString()}/cancel`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(notFoundRes.status).toBe(404);
  });

  test('T11: full happy path register, login, list, book, list own, cancel', async () => {
    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Happy Path User',
      email: 'happy@example.com',
      password: 'password123'
    });
    expect(registerRes.status).toBe(201);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'happy@example.com',
      password: 'password123'
    });
    expect(loginRes.status).toBe(200);
    const jwt = loginRes.body.token;

    const doctorsRes = await request(app)
      .get('/api/doctors')
      .set('Authorization', `Bearer ${jwt}`);
    expect(doctorsRes.status).toBe(200);
    const chosenDoctor = doctorsRes.body.doctors[0];

    const slotsRes = await request(app)
      .get(`/api/doctors/${chosenDoctor.id}/slots?date=2026-12-20`)
      .set('Authorization', `Bearer ${jwt}`);
    expect(slotsRes.status).toBe(200);
    const freeSlot = slotsRes.body.slots.find((s) => s.available);

    const bookRes = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${jwt}`)
      .send({
        doctorId: chosenDoctor.id,
        date: '2026-12-20',
        time: freeSlot.time
      });
    expect(bookRes.status).toBe(201);

    const myRes = await request(app)
      .get('/api/appointments/me')
      .set('Authorization', `Bearer ${jwt}`);
    expect(myRes.status).toBe(200);
    expect(myRes.body.appointments).toHaveLength(1);
    expect(myRes.body.appointments[0].status).toBe('booked');

    const cancelRes = await request(app)
      .patch(`/api/appointments/${bookRes.body.appointment.id}/cancel`)
      .set('Authorization', `Bearer ${jwt}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.appointment.status).toBe('cancelled');
  });

  test('returns 404 for unknown routes and 500 without stack trace on unexpected errors', async () => {
    const unknownRoute = await request(app).get('/api/unknown-endpoint');
    expect(unknownRoute.status).toBe(404);
    expect(unknownRoute.body).toEqual({ error: 'Route not found' });

    const spy = jest.spyOn(Doctor, 'find').mockImplementationOnce(() => {
      throw new Error('Unexpected database failure');
    });

    const serverErrRes = await request(app)
      .get('/api/doctors')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(serverErrRes.status).toBe(500);
    expect(serverErrRes.body).toEqual({ error: 'Internal server error' });
    expect(serverErrRes.body.stack).toBeUndefined();

    spy.mockRestore();
  });
});
