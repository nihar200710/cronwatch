const { computeStatus } = require('../src/services/statusService');

const base = new Date('2026-01-01T12:00:00Z');
const at = (min) => new Date(base.getTime() + min * 60000);
const job = { status: 'Healthy', lastPingAt: base, intervalMinutes: 10, graceMinutes: 5 };

describe('computeStatus', () => {
  test.each([
    [9, 'Healthy'],
    [10, 'Healthy'],
    [12, 'Late'],
    [15, 'Late'],
    [16, 'Missed'],
  ])('at +%i min the status is %s', (minutes, expected) => {
    expect(computeStatus(job, at(minutes))).toBe(expected);
  });

  test('no lastPingAt gives New', () => {
    const newJob = { ...job, lastPingAt: null, status: 'New' };
    expect(computeStatus(newJob, at(100))).toBe('New');
  });

  test('Failed stays Failed even much later', () => {
    const failedJob = { ...job, status: 'Failed' };
    expect(computeStatus(failedJob, at(500))).toBe('Failed');
  });

  test('graceMinutes 0 goes straight to Missed after the interval', () => {
    const strictJob = { ...job, graceMinutes: 0 };
    expect(computeStatus(strictJob, at(11))).toBe('Missed');
  });
});