const request = require('supertest');
const app = require('../src/app');
const Job = require('../src/models/Job');
const { connectTestDB, clearDB, closeDB } = require('./setup');

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);
describe('POST /api/jobs validation', () => {
  test('missing name returns 400 with details', async () => {
    // Act: send { intervalMinutes: 60 } with no name
    // Assert: status 400, res.body.details is a non-empty array
  });

  test('rejects intervalMinutes of 0 and -5', async () => {
    // Hint: loop over [0, -5] with for...of, expect 400 each time
  });

  test('rejects non-integer intervalMinutes 2.5', async () => {});

  test('duplicate name returns 409', async () => {
    // Hint: create once (use Job.create or the API), then POST the same name again
  });

  test('ignores status and token sent by the client', async () => {
    // Send { name, intervalMinutes: 5, status: 'Healthy', token: 'a'.repeat(32) }
    // Assert on the DATABASE: status 'New' and token !== 'aaaa...'
  });
});

describe('GET /api/jobs', () => {
  test('returns all created jobs', async () => {});
});

describe('GET /api/jobs/:id', () => {
  test('returns the job', async () => {});
  test('unknown valid id returns 404', async () => {
    // use 64b7f0c2e1d3a4b5c6d7e8f9
  });
  test('invalid id "abc" returns 400', async () => {});
});

describe('PUT /api/jobs/:id', () => {
  test('updates intervalMinutes', async () => {});
  test('invalid value returns 400', async () => {});
});

describe('DELETE /api/jobs/:id', () => {
  test('returns 204 and removes the job and its pings', async () => {
    // Create job, create a Ping with Ping.create({ jobId: job._id }),
    // delete via API, then check Job.findById and Ping.countDocuments({ jobId })
    // You will need: const Ping = require('../src/models/Ping');
  });
});