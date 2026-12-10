const rateLimit = require('express-rate-limit');

const pingLimiter = rateLimit({
  windowMs: 60 * 1000,                                  // 1 minute window
  limit: Number(process.env.PING_RATE_LIMIT) || 120,    // max requests per IP per window
  standardHeaders: true,                                // sends RateLimit-* headers
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down' },
});

module.exports = { pingLimiter };