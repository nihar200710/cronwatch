const mongoose = require('mongoose');

const PING_TTL_SECONDS = 14 * 24 * 60 * 60; // 14 days

const pingSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
    index: true, // we always look up pings by job
  },
  receivedAt: {
    type: Date,
    default: Date.now, // function reference, evaluated per document
  },
  type: {
    type: String,
    enum: ['success', 'fail'],
    default: 'success',
  },
  ip: { type: String },
});

// Delete each ping 14 days after receivedAt
pingSchema.index({ receivedAt: 1 }, { expireAfterSeconds: PING_TTL_SECONDS });

module.exports = mongoose.model('Ping', pingSchema);