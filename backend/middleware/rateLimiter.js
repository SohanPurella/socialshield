const rateLimit = require('express-rate-limit');

/** Global limiter: 100 requests per 15 minutes per IP */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in 15 minutes.' },
});

/** Strict limiter for the /analyze-account endpoint: 10 per minute */
const analysisLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Analysis rate limit reached. Max 10 scans per minute.' },
});

module.exports = { globalLimiter, analysisLimiter };
