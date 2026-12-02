const request = require('supertest');
const createApp = require('../src/app');
const User = require('../src/features/auth/auth.model');
const { setupTestDb, clearTestDb, teardownTestDb } = require('./setup/testDb');

const app = createApp();

describe('Auth API (T1 - T4)', () => {
  beforeAll(async () => {
    await setupTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await teardownTestDb();
  });

  test('T1: registers with valid data and omits password from response', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Asha Verma',
      email: 'asha@example.com',
      password: 'password123'
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toEqual(
      expect.objectContaining({
        name: 'Asha Verma',
        email: 'asha@example.com'
      })
    );
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  test('T2: rejects registration with duplicate email (409)', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Asha Verma',
      email: 'asha@example.com',
      password: 'password123'
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Asha Duplicate',
      email: 'asha@example.com',
      password: 'password123'
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  test('rejects registration with missing fields or short password (400)', async () => {
    const shortRes = await request(app).post('/api/auth/register').send({
      name: 'Asha',
      email: 'asha@example.com',
      password: '123'
    });
    expect(shortRes.status).toBe(400);
    expect(shortRes.body).toEqual({ error: expect.any(String) });

    const missingName = await request(app).post('/api/auth/register').send({
      email: 'asha@example.com',
      password: 'password123'
    });
    expect(missingName.status).toBe(400);

    const invalidEmail = await request(app).post('/api/auth/register').send({
      name: 'Asha',
      email: 'not-an-email',
      password: 'password123'
    });
    expect(invalidEmail.status).toBe(400);
  });

  test('T3: logs in with correct credentials and returns JWT (200)', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Asha Verma',
      email: 'asha@example.com',
      password: 'password123'
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'asha@example.com',
      password: 'password123'
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('asha@example.com');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  test('T4: rejects login with wrong password or unknown email (401)', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Asha Verma',
      email: 'asha@example.com',
      password: 'password123'
    });

    const wrongPass = await request(app).post('/api/auth/login').send({
      email: 'asha@example.com',
      password: 'wrongpassword'
    });
    expect(wrongPass.status).toBe(401);
    expect(wrongPass.body).toEqual({ error: expect.any(String) });

    const unknownUser = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'password123'
    });
    expect(unknownUser.status).toBe(401);
  });

  test('rejects login with missing fields (400) and invalid token on protected route (401)', async () => {
    const missingRes = await request(app).post('/api/auth/login').send({
      email: 'asha@example.com'
    });
    expect(missingRes.status).toBe(400);

    const badTokenRes = await request(app)
      .get('/api/doctors')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badTokenRes.status).toBe(401);
    expect(badTokenRes.body).toEqual({ error: expect.any(String) });

    // Token belonging to a deleted user must also return 401
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Temp User',
      email: 'temp@example.com',
      password: 'password123'
    });
    await User.deleteOne({ email: 'temp@example.com' });

    const deletedUserRes = await request(app)
      .get('/api/doctors')
      .set('Authorization', `Bearer ${reg.body.token}`);
    expect(deletedUserRes.status).toBe(401);
  });
});
