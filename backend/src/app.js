const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config/env');
const { createAiRouter } = require('./routes/aiRoutes');
const { AppError } = require('./utils/AppError');

function createApp(options = {}) {
  const app = express();

  const allowedOrigins = (options.clientOrigin ?? config.clientOrigin)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new AppError('Origin not allowed by CORS.', 403, 'CORS_FORBIDDEN'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      status: 'ok',
      model: config.geminiModel,
      apiKeyConfigured: Boolean(
        config.geminiApiKey && config.geminiApiKey !== 'your_google_gemini_api_key_here'
      ),
    });
  });

  app.use('/api/ai', createAiRouter(options));

  app.use((_req, _res, next) => {
    next(new AppError('Requested endpoint was not found.', 404, 'NOT_FOUND'));
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_JSON',
          message: 'Malformed JSON payload.',
        },
      });
    }

    const statusCode = err?.statusCode || 500;
    const code = err?.code || 'INTERNAL_ERROR';
    const message =
      statusCode >= 500 && !(err instanceof AppError)
        ? 'An unexpected server error occurred.'
        : err.message;

    return res.status(statusCode).json({
      success: false,
      error: {
        code,
        message,
      },
    });
  });

  return app;
}

module.exports = { createApp };
