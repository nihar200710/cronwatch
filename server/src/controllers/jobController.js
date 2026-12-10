const Job = require('../models/Job');
const Ping = require('../models/Ping');
const StatusEvent = require('../models/StatusEvent');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function pickJobFields(body) {
  const allowed = ['name', 'intervalMinutes', 'graceMinutes'];
  const data = {};
  for (const key of allowed) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
}

const createJob = asyncHandler(async (req, res) => {
  const job = await Job.create(pickJobFields(req.body));
  res.status(201).json(job);
});

const listJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 });
  res.json(jobs);
});

const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  res.json(job);
});

const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  job.set(pickJobFields(req.body));
  await job.save();
  res.json(job);
});

const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndDelete(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  await Promise.all([
    Ping.deleteMany({ jobId: job._id }),
    StatusEvent.deleteMany({ jobId: job._id }),
  ]);
  res.status(204).send();
});

function parseLimit(value) {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n) || n < 1) return 50;
  return Math.min(n, 200);
}

const getJobPings = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).select('_id');
  if (!job) throw new ApiError(404, 'Job not found');

  const pings = await Ping.find({ jobId: job._id })
    .sort({ receivedAt: -1 })
    .limit(parseLimit(req.query.limit));

  res.json(pings);
});

const getJobEvents = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).select('_id');
  if (!job) throw new ApiError(404, 'Job not found');

  const events = await StatusEvent.find({ jobId: job._id })
    .sort({ at: -1 })
    .limit(parseLimit(req.query.limit));

  res.json(events);
});

module.exports = {
  createJob,
  listJobs,
  getJob,
  updateJob,
  deleteJob,
  getJobPings,
  getJobEvents,
};