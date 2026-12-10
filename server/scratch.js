require('dotenv').config();
const connectDB = require('./src/config/db');
const Job = require('./src/models/Job');
const StatusEvent = require('./src/models/StatusEvent');
const { runCheck } = require('./src/services/checker');

(async () => {
  await connectDB(process.env.MONGO_URI);
  await Job.deleteMany({});
  await StatusEvent.deleteMany({});

  const base = new Date('2026-01-01T12:00:00Z');
  const at = (m) => new Date(base.getTime() + m * 60000);

  const job = await Job.create({
    name: 'Checker test',
    intervalMinutes: 10,
    graceMinutes: 5,
    status: 'Healthy',
    lastPingAt: base,
  });

  console.log(await runCheck(at(5)));
  console.log(await runCheck(at(12)));
  console.log(await runCheck(at(13)));
  console.log(await runCheck(at(16)));
  console.log(await StatusEvent.find({ jobId: job._id }).lean());

  await Job.deleteMany({});
  await StatusEvent.deleteMany({});
  process.exit(0);
})();