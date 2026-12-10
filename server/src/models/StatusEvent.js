const mongoose = require('mongoose');
const { STATUSES } = require('./Job');

const statusEventSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
    index: true,
  },
  from: { type: String, enum: STATUSES, required: true },
  to: { type: String, enum: STATUSES, required: true },
  at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('StatusEvent', statusEventSchema);