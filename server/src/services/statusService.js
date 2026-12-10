function computeStatus(job, now) {
  if (job.status === 'Failed') return 'Failed';
  if (!job.lastPingAt) return 'New';

  const lastPingMs = new Date(job.lastPingAt).getTime();
  const nowMs = new Date(now).getTime();

  const intervalMs = job.intervalMinutes * 60 * 1000;
  const graceMs = job.graceMinutes * 60 * 1000;

  const dueAt = lastPingMs + intervalMs;
  const deadline = dueAt + graceMs;

  if (nowMs > deadline) return 'Missed';
  if (nowMs > dueAt) return 'Late';
  return 'Healthy';
}

module.exports = { computeStatus };