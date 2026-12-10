const Job = require('../models/Job');
const { STATUSES } = require('../models/Job');
const asyncHandler = require('../utils/asyncHandler');

const getStats = asyncHandler(async (req, res) => {
  const grouped = await Job.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  // Start with zero for every status, then fill in what the database returned
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  let total = 0;
  for (const { _id, count } of grouped) {
    counts[_id] = count;
    total += count;
  }

  res.json({ total, counts });
});

module.exports = { getStats };