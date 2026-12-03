const rateLimit = require('express-rate-limit');
const config = require('../config/env');

function createChatRateLimiter(overrides = {}) {
  const windowMs = overrides.windowMs ?? config.rateLimitWindowMs;
  const limit = overrides.limit ?? config.rateLimitMax;

  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many chat requests. Please wait a moment before sending another message.',
      },
    },
  });
}

module.exports = { createChatRateLimiter };
