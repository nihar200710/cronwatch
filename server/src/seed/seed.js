require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Job = require('../models/Job');
const Ping = require('../models/Ping');
const StatusEvent = require('../models/StatusEvent');

const minutesAgo = (m) => new Date(Date.now() - m * 60 * 1000);

// lastPingMin: how long ago the last ping was. Chosen so the checker agrees with `status`.
const DEMO_JOBS = [
  { name: 'Nightly DB backup',    intervalMinutes: 60,  graceMinutes: 10, status: 'Healthy', lastPingMin: 20 },
  { name: 'Hourly report email',  intervalMinutes: 60,  graceMinutes: 10, status: 'Late',    lastPingMin: 65 },
  { name: 'Weekly log cleanup',   intervalMinutes: 60,  graceMinutes: 10, status: 'Missed',  lastPingMin: 200 },
  { name: 'Payment sync',         intervalMinutes: 30,  graceMinutes: 5,  status: 'Failed',  lastPingMin: 12 },
  { name: 'Newsletter sender',    intervalMinutes: 120, graceMinutes: 15, status: 'New',     lastPingMin: null },
];

async function seed() {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_SEED !== 'true') {
    throw new Error('Refusing to seed production without ALLOW_SEED=true');
  }
  await connectDB(process.env.MONGO_URI);
  await Promise.all([Job.deleteMany({}), Ping.deleteMany({}), StatusEvent.deleteMany({})]);

  for (const d of DEMO_JOBS) {
    const lastPingAt = d.lastPingMin === null ? null : minutesAgo(d.lastPingMin);
    const job = await Job.create({
      name: d.name, intervalMinutes: d.intervalMinutes, graceMinutes: d.graceMinutes,
      status: d.status, lastPingAt,
    });

    if (lastPingAt) {
      // 5 earlier pings, one interval apart, then the latest one
      const pings = [];
      for (let i = 5; i >= 0; i--) {
        pings.push({
          jobId: job._id,
          receivedAt: minutesAgo(d.lastPingMin + i * d.intervalMinutes),
          type: d.status === 'Failed' && i === 0 ? 'fail' : 'success',
          ip: '203.0.113.10',
        });
      }
      await Ping.insertMany(pings);
    }

    // A short status history that ends at the current status
    const path = { Healthy: ['New', 'Healthy'], Late: ['New', 'Healthy', 'Late'],
      Missed: ['New', 'Healthy', 'Late', 'Missed'], Failed: ['New', 'Healthy', 'Failed'], New: ['New'] }[d.status];
    const events = [];
    for (let i = 1; i < path.length; i++) {
      events.push({ jobId: job._id, from: path[i - 1], to: path[i],
        at: minutesAgo((path.length - i) * 10) });
    }
    if (events.length) await StatusEvent.insertMany(events);
  }

  console.log(`Seeded ${DEMO_JOBS.length} demo jobs`);
  await mongoose.connection.close();
}

seed().catch((err) => { console.error(err.message); process.exit(1); });