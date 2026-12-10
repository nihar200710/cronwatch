const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Job = require('../src/models/Job');
const Ping = require('../src/models/Ping');
const StatusEvent = require('../src/models/StatusEvent');

async function connectTestDB() {
  const uri = process.env.MONGO_URI_TEST;
  if (!uri) throw new Error('MONGO_URI_TEST is not set in .env');

  // Safety: never run tests against a database that is not clearly a test one
  const dbName = new URL(uri).pathname.replace('/', '');
  if (!dbName.includes('test')) {
    throw new Error(`Refusing to run tests on database "${dbName}"`);
  }

  await connectDB(uri);
  await Promise.all([Job.init(), Ping.init(), StatusEvent.init()]);
}

async function clearDB() {
  await Promise.all([Job.deleteMany({}), Ping.deleteMany({}), StatusEvent.deleteMany({})]);
}

async function closeDB() {
  await mongoose.connection.close();
}

module.exports = { connectTestDB, clearDB, closeDB };