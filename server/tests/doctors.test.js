const request = require('supertest');
const mongoose = require('mongoose');
const createApp = require('../src/app');
const { seedDoctors } = require('../src/features/doctors/doctors.seed');
const { setupTestDb, clearTestDb, teardownTestDb } = require('./setup/testDb');

const app = createApp();

describe('Doctors API', () => {
  let token;
  let doctors;

  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    doctors = await seedDoctors();
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Patient One',
      email: 'patient1@example.com',
      password: 'password123'
    });
    token = reg.body.token;
  });

  afterAll(async () => {
    await teardownTestDb();
  });

  test('lists doctors and filters by specialty when authenticated', async () => {
    const allRes = await request(app)
      .get('/api/doctors')
      .set('Authorization', `Bearer ${token}`);

    expect(allRes.status).toBe(200);
    expect(allRes.body.doctors.length).toBe(doctors.length);
    expect(allRes.body.specialties).toContain('Cardiology');

    const allViaQuery = await request(app)
      .get('/api/doctors?specialty=all')
      .set('Authorization', `Bearer ${token}`);
    expect(allViaQuery.status).toBe(200);
    expect(allViaQuery.body.doctors.length).toBe(doctors.length);

    const cardioRes = await request(app)
      .get('/api/doctors?specialty=cardiology')
      .set('Authorization', `Bearer ${token}`);

    expect(cardioRes.status).toBe(200);
    expect(cardioRes.body.doctors.length).toBe(2);
    expect(cardioRes.body.doctors.every((d) => d.specialty === 'Cardiology')).toBe(true);
  });

  test('returns free and taken slots for a doctor on a given date', async () => {
    const doctorId = doctors[0]._id.toString();
    const date = '2026-12-10';

    await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({ doctorId, date, time: '10:00' });

    const slotsRes = await request(app)
      .get(`/api/doctors/${doctorId}/slots?date=${date}`)
      .set('Authorization', `Bearer ${token}`);

    expect(slotsRes.status).toBe(200);
    expect(slotsRes.body.date).toBe(date);
    expect(slotsRes.body.slots[0]).toEqual({
      time: '10:00',
      status: 'taken',
      available: false
    });
    expect(slotsRes.body.slots[1]).toEqual({
      time: '11:00',
      status: 'free',
      available: true
    });
  });

  test('returns 400 for invalid doctor ID or invalid date and 404 when doctor is not found', async () => {
    const doctorId = doctors[0]._id.toString();

    const missingDateRes = await request(app)
      .get(`/api/doctors/${doctorId}/slots`)
      .set('Authorization', `Bearer ${token}`);
    expect(missingDateRes.status).toBe(400);

    const invalidDateRes = await request(app)
      .get(`/api/doctors/${doctorId}/slots?date=2026-02-30`)
      .set('Authorization', `Bearer ${token}`);
    expect(invalidDateRes.status).toBe(400);

    const invalidIdRes = await request(app)
      .get('/api/doctors/not-an-id/slots?date=2026-12-10')
      .set('Authorization', `Bearer ${token}`);
    expect(invalidIdRes.status).toBe(400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app)
      .get(`/api/doctors/${missingId}/slots?date=2026-12-10`)
      .set('Authorization', `Bearer ${token}`);
    expect(notFoundRes.status).toBe(404);
  });
});
