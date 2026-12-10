const Job = require('../models/Job');
const Ping = require('../models/Ping');
const StatusEvent = require('../models/StatusEvent');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Only these fields may be set by the client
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
  await job.save(); // save() runs the validators on changed fields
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

module.exports = { createJob, listJobs, getJob, updateJob, deleteJob };