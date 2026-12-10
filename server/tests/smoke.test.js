const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, clearDB, closeDB } = require('./setup');

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);

test('health endpoint returns ok', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('ok');
});

test('database starts empty for each test', async () => {
  const res = await request(app).get('/api/jobs');
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});