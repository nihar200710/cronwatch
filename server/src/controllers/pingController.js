const Job = require('../models/Job');
const Ping = require('../models/Ping');
const StatusEvent = require('../models/StatusEvent');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const TOKEN_FORMAT = /^[a-f0-9]{32}$/;

function recordPing(type) {
  return asyncHandler(async (req, res) => {
    const { token } = req.params;

    // Cheap format check: skips the database for obviously fake tokens
    if (!TOKEN_FORMAT.test(token)) throw new ApiError(404, 'Job not found');

    const job = await Job.findOne({ token });
    if (!job) throw new ApiError(404, 'Job not found');

    const now = new Date();
    const oldStatus = job.status;
    const newStatus = type === 'success' ? 'Healthy' : 'Failed';

    await Ping.create({ jobId: job._id, receivedAt: now, type, ip: req.ip });

    job.lastPingAt = now;
    job.status = newStatus;
    await job.save();

    if (oldStatus !== newStatus) {
      await StatusEvent.create({ jobId: job._id, from: oldStatus, to: newStatus, at: now });
    }

    res.json({ ok: true, job: job.name, status: newStatus });
  });
}

module.exports = {
  successPing: recordPing('success'),
  failPing: recordPing('fail'),
};