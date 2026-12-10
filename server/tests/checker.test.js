const request = require('supertest');
const app = require('../src/app');
const Job = require('../src/models/Job');
const StatusEvent = require('../src/models/StatusEvent');
const { runCheck } = require('../src/services/checker');
const { connectTestDB, clearDB, closeDB } = require('./setup');

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);

const base = new Date('2026-01-01T12:00:00Z');
const at = (min) => new Date(base.getTime() + min * 60000);

async function makeJob(overrides = {}) {
  return Job.create({
    name: 'Checker job',
    intervalMinutes: 10,
    graceMinutes: 5,
    status: 'Healthy',
    lastPingAt: base,
    ...overrides,
  });
}

describe('runCheck', () => {
  test('returns 0 and keeps job Healthy before due time', async () => {
    const job = await makeJob();

    const changed = await runCheck(at(5));
    expect(changed).toBe(0);

    const updated = await Job.findById(job._id);
    expect(updated.status).toBe('Healthy');

    const events = await StatusEvent.find({ jobId: job._id });
    expect(events).toHaveLength(0);
  });

  test('transitions Healthy to Late and records one event', async () => {
    const job = await makeJob();

    const changed = await runCheck(at(12));
    expect(changed).toBe(1);

    const updated = await Job.findById(job._id);
    expect(updated.status).toBe('Late');

    const events = await StatusEvent.find({ jobId: job._id });
    expect(events).toHaveLength(1);
    expect(events[0].from).toBe('Healthy');
    expect(events[0].to).toBe('Late');
  });

  test('second check while still Late returns 0 and creates no duplicate event', async () => {
    const job = await makeJob();

    await runCheck(at(12));
    const secondChanged = await runCheck(at(13));
    expect(secondChanged).toBe(0);

    const events = await StatusEvent.find({ jobId: job._id });
    expect(events).toHaveLength(1);
  });

  test('transitions Late to Missed after grace period with two events total', async () => {
    const job = await makeJob();

    await runCheck(at(12));
    const changed = await runCheck(at(16));
    expect(changed).toBe(1);

    const updated = await Job.findById(job._id);
    expect(updated.status).toBe('Missed');

    const events = await StatusEvent.find({ jobId: job._id }).sort({ at: 1, _id: 1 });
    expect(events).toHaveLength(2);
    expect(events.map((e) => [e.from, e.to])).toEqual([
      ['Healthy', 'Late'],
      ['Late', 'Missed'],
    ]);
  });

  test('recovery ping after Missed transitions back to Healthy and logs Missed -> Healthy', async () => {
    const job = await makeJob();

    await runCheck(at(12));
    await runCheck(at(16));

    const res = await request(app).get(`/api/ping/${job.token}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Healthy');

    const events = await StatusEvent.find({ jobId: job._id }).sort({ at: 1, _id: 1 });
    expect(events).toHaveLength(3);
    expect(events[2].from).toBe('Missed');
    expect(events[2].to).toBe('Healthy');
  });

  test('Failed job stays Failed and returns 0 even much later', async () => {
    const job = await makeJob({ status: 'Failed' });

    const changed = await runCheck(at(500));
    expect(changed).toBe(0);

    const updated = await Job.findById(job._id);
    expect(updated.status).toBe('Failed');

    const events = await StatusEvent.find({ jobId: job._id });
    expect(events).toHaveLength(0);
  });
});