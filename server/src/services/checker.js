const cron = require('node-cron');
const Job = require('../models/Job');
const StatusEvent = require('../models/StatusEvent');
const { computeStatus } = require('./statusService');

async function runCheck(now) {
  const jobs = await Job.find({ status: { $ne: 'Failed' } }).lean();
  let changed = 0;

  for (const job of jobs) {
    try {
      const newStatus = computeStatus(job, now);
      if (newStatus === job.status) continue;

      const oldStatus = job.status;
      const res = await Job.updateOne(
        { _id: job._id, status: oldStatus },
        { $set: { status: newStatus } }
      );

      if (res.modifiedCount === 0) continue;

      await StatusEvent.create({
        jobId: job._id,
        from: oldStatus,
        to: newStatus,
        at: now,
      });

      changed += 1;
    } catch (err) {
      console.error(`Checker failed for job ${job._id}:`, err.message);
    }
  }

  return changed;
}

function startChecker() {
  cron.schedule('* * * * *', async () => {
    try {
      await runCheck(new Date());
    } catch (err) {
      console.error('Cron checker run failed:', err.message);
    }
  });
}

module.exports = { runCheck, startChecker }; 