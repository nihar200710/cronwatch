const request = require('supertest');
const app = require('../src/app');
const Job = require('../src/models/Job');
const Ping = require('../src/models/Ping');
const StatusEvent = require('../src/models/StatusEvent');
const { connectTestDB, clearDB, closeDB } = require('./setup');

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);

describe('Public ping routes', () => {
  test('GET /api/ping/:token records success ping and transitions New to Healthy', async () => {
    const job = await Job.create({ name: 'Backup job', intervalMinutes: 10 });

    const res = await request(app).get(`/api/ping/${job.token}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Healthy');

    const updatedJob = await Job.findById(job._id);
    expect(updatedJob.status).toBe('Healthy');
    expect(updatedJob.lastPingAt).not.toBeNull();

    const pings = await Ping.find({ jobId: job._id });
    expect(pings).toHaveLength(1);
    expect(pings[0].type).toBe('success');

    const events = await StatusEvent.find({ jobId: job._id });
    expect(events).toHaveLength(1);
    expect(events[0].from).toBe('New');
    expect(events[0].to).toBe('Healthy');
  });

  test('POST /api/ping/:token works as well', async () => {
    const job = await Job.create({ name: 'Backup job', intervalMinutes: 10 });

    const res = await request(app).post(`/api/ping/${job.token}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Healthy');

    const count = await Ping.countDocuments({ jobId: job._id });
    expect(count).toBe(1);
  });

  test('invalid or unknown tokens return 404 without creating Ping documents', async () => {
    const badFormat = await request(app).get('/api/ping/wrongtoken');
    expect(badFormat.status).toBe(404);

    const unknownToken = await request(app).get(`/api/ping/${'0'.repeat(32)}`);
    expect(unknownToken.status).toBe(404);

    const totalPings = await Ping.countDocuments({});
    expect(totalPings).toBe(0);
  });

  test('GET /api/ping/:token/fail sets status to Failed and logs fail ping', async () => {
    const job = await Job.create({ name: 'Backup job', intervalMinutes: 10 });

    const res = await request(app).get(`/api/ping/${job.token}/fail`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Failed');

    const pings = await Ping.find({ jobId: job._id });
    expect(pings).toHaveLength(1);
    expect(pings[0].type).toBe('fail');

    const events = await StatusEvent.find({ jobId: job._id });
    expect(events).toHaveLength(1);
    expect(events[0].from).toBe('New');
    expect(events[0].to).toBe('Failed');
  });

  test('recovery after failure records New -> Failed -> Healthy events in order', async () => {
    const job = await Job.create({ name: 'Backup job', intervalMinutes: 10 });

    await request(app).get(`/api/ping/${job.token}/fail`).expect(200);
    const recoverRes = await request(app).get(`/api/ping/${job.token}`).expect(200);
    expect(recoverRes.body.status).toBe('Healthy');

    const events = await StatusEvent.find({ jobId: job._id }).sort({ at: 1, _id: 1 });
    expect(events).toHaveLength(2);
    expect(events.map((e) => [e.from, e.to])).toEqual([
      ['New', 'Failed'],
      ['Failed', 'Healthy'],
    ]);
  });

  test('consecutive healthy pings do not create duplicate StatusEvents', async () => {
    const job = await Job.create({ name: 'Backup job', intervalMinutes: 10 });

    await request(app).get(`/api/ping/${job.token}`).expect(200);
    await request(app).get(`/api/ping/${job.token}`).expect(200);

    const pingCount = await Ping.countDocuments({ jobId: job._id });
    expect(pingCount).toBe(2);

    const events = await StatusEvent.find({ jobId: job._id });
    expect(events).toHaveLength(1);
  });
});