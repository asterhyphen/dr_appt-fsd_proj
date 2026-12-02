const request = require('supertest');
const createApp = require('../src/app');
const errorHandler = require('../src/shared/middleware/errorHandler');

const app = createApp();

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
}

describe('Central Error Handler & Auth Edge Cases', () => {
  test('returns 400 for malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{ invalid-json');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid JSON payload' });
  });

  test('returns 401 when Bearer header has an empty token', async () => {
    const res = await request(app)
      .get('/api/doctors')
      .set('Authorization', 'Bearer   ');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Authentication token is required' });
  });

  test('normalizes Mongoose ValidationError, CastError, and 11000 key patterns', () => {
    const res1 = createMockRes();
    errorHandler({ name: 'ValidationError', errors: { name: { message: 'Name is required' } } }, {}, res1, jest.fn());
    expect(res1.statusCode).toBe(400);
    expect(res1.body).toEqual({ error: 'Name is required' });

    const res2 = createMockRes();
    errorHandler({ name: 'ValidationError', errors: {} }, {}, res2, jest.fn());
    expect(res2.statusCode).toBe(400);
    expect(res2.body).toEqual({ error: 'Validation failed' });

    const res3 = createMockRes();
    errorHandler({ name: 'CastError' }, {}, res3, jest.fn());
    expect(res3.statusCode).toBe(400);
    expect(res3.body).toEqual({ error: 'Invalid identifier format' });

    const res4 = createMockRes();
    errorHandler({ code: 11000, keyPattern: { email: 1 } }, {}, res4, jest.fn());
    expect(res4.statusCode).toBe(409);
    expect(res4.body).toEqual({ error: 'Email is already registered' });

    const res5 = createMockRes();
    errorHandler({ code: 11000, keyPattern: { doctorId: 1, date: 1, time: 1 } }, {}, res5, jest.fn());
    expect(res5.statusCode).toBe(409);
    expect(res5.body).toEqual({ error: 'Slot already booked' });

    const res6 = createMockRes();
    errorHandler({ code: 11000 }, {}, res6, jest.fn());
    expect(res6.statusCode).toBe(409);
    expect(res6.body).toEqual({ error: 'Resource already exists' });
  });
});
