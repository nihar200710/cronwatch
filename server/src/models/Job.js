const mongoose = require('mongoose');
const generateToken = require('../utils/generateToken');

const STATUSES = ['New', 'Healthy', 'Late', 'Missed', 'Failed'];

const jobSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name must be at most 100 characters'],
    },
    token: {
      type: String,
      unique: true,
      default: generateToken,
      immutable: true, // can never be changed after creation
    },
    intervalMinutes: {
      type: Number,
      required: [true, 'intervalMinutes is required'],
      min: [1, 'intervalMinutes must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'intervalMinutes must be a whole number',
      },
    },
    graceMinutes: {
      type: Number,
      default: 5,
      min: [0, 'graceMinutes cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'graceMinutes must be a whole number',
      },
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'New',
    },
    lastPingAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Job', jobSchema);
module.exports.STATUSES = STATUSES;