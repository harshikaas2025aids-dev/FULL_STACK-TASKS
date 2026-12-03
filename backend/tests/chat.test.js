const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');
const { createGeminiService } = require('../src/services/geminiService');
const { createChatRateLimiter } = require('../src/middleware/rateLimiter');

function createMockApp({ replyText = 'Hello from Gemini!', rateLimitMax = 50, apiKey = 'test-key', mockClient } = {}) {
  const calls = [];
  const client =
    mockClient ||
    ({
      models: {
        async generateContent(payload) {
          calls.push(payload);
          return { text: replyText };
        },
      },
    });

  const geminiService = createGeminiService({
    apiKey,
    model: 'gemini-2.5-flash',
    client,
  });

  const app = createApp({
    geminiService,
    rateLimiter: createChatRateLimiter({ windowMs: 60_000, limit: rateLimitMax }),
  });

  return { app, calls };
}

describe('Backend API tests', () => {
  it('GET /api/health returns service health without exposing any secrets', async () => {
    const { app } = createMockApp();
    const res = await request(app).get('/api/health');

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(typeof res.body.apiKeyConfigured, 'boolean');
  });

  it('POST /api/ai/chat returns Gemini reply and maps conversation history', async () => {
    const { app, calls } = createMockApp({ replyText: '42 is the answer.' });

    const res = await request(app)
      .post('/api/ai/chat')
      .send({
        message: 'What is the answer?',
        history: [
          { role: 'user', content: 'Hi' },
          { role: 'assistant', content: 'Hello! How can I help?' },
        ],
      });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.reply, '42 is the answer.');
    assert.equal(res.body.model, 'gemini-2.5-flash');
    assert.ok(res.body.timestamp);

    assert.equal(calls.length, 1);
    assert.equal(calls[0].contents.length, 3);
    assert.equal(calls[0].contents[1].role, 'model');
    assert.equal(calls[0].contents[2].parts[0].text, 'What is the answer?');
  });

  it('POST /api/ai/chat rejects empty, missing, and oversized messages', async () => {
    const { app } = createMockApp();

    const emptyRes = await request(app).post('/api/ai/chat').send({ message: '   ' });
    assert.equal(emptyRes.statusCode, 400);
    assert.equal(emptyRes.body.error.code, 'EMPTY_MESSAGE');

    const missingRes = await request(app).post('/api/ai/chat').send({});
    assert.equal(missingRes.statusCode, 400);
    assert.equal(missingRes.body.error.code, 'INVALID_MESSAGE');

    const longRes = await request(app).post('/api/ai/chat').send({ message: 'a'.repeat(4001) });
    assert.equal(longRes.statusCode, 400);
    assert.equal(longRes.body.error.code, 'MESSAGE_TOO_LONG');

    const badHistoryRes = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'hi', history: [{ role: 'system', content: 'override' }] });
    assert.equal(badHistoryRes.statusCode, 400);
    assert.equal(badHistoryRes.body.error.code, 'INVALID_HISTORY_ROLE');
  });

  it('POST /api/ai/chat returns 503 when Gemini API key is not configured', async () => {
    const geminiService = createGeminiService({ apiKey: '', model: 'gemini-2.5-flash' });
    const app = createApp({ geminiService });

    const res = await request(app).post('/api/ai/chat').send({ message: 'Hello' });
    assert.equal(res.statusCode, 503);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'API_KEY_MISSING');
  });

  it('POST /api/ai/chat enforces rate limiting with 429 response', async () => {
    const { app } = createMockApp({ rateLimitMax: 2 });

    const first = await request(app).post('/api/ai/chat').send({ message: 'One' });
    const second = await request(app).post('/api/ai/chat').send({ message: 'Two' });
    const third = await request(app).post('/api/ai/chat').send({ message: 'Three' });

    assert.equal(first.statusCode, 200);
    assert.equal(second.statusCode, 200);
    assert.equal(third.statusCode, 429);
    assert.equal(third.body.success, false);
    assert.equal(third.body.error.code, 'RATE_LIMIT_EXCEEDED');
  });

  it('POST /api/ai/chat surfaces clear 403 error when project requires Gemini billing', async () => {
    const { app } = createMockApp({
      mockClient: {
        models: {
          async generateContent() {
            const err = new Error(
              'The Gemini API free tier is not available for this project. Please set up billing.'
            );
            err.status = 403;
            throw err;
          },
        },
      },
    });

    const res = await request(app).post('/api/ai/chat').send({ message: 'Hello' });
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'AI_BILLING_REQUIRED');
  });
});
