const { GoogleGenAI } = require('@google/genai');
const config = require('../config/env');
const { AppError } = require('../utils/AppError');

const SYSTEM_INSTRUCTION =
  'You are a helpful, accurate, and concise AI assistant. Format responses cleanly with Markdown when helpful (such as code blocks, lists, and headings).';

function isPlaceholderKey(apiKey) {
  return !apiKey || apiKey === 'your_google_gemini_api_key_here';
}

function createGeminiService(options = {}) {
  const apiKey = options.apiKey ?? config.geminiApiKey;
  const model = options.model ?? config.geminiModel;
  let client = options.client ?? null;

  function getClient() {
    if (client) {
      return client;
    }
    if (isPlaceholderKey(apiKey)) {
      throw new AppError(
        'Gemini API key is not configured on the server. Add GEMINI_API_KEY to backend/.env.',
        503,
        'API_KEY_MISSING'
      );
    }
    client = new GoogleGenAI({ apiKey });
    return client;
  }

  async function generateChatReply({ message, history = [] }) {
    const ai = getClient();

    const contents = [
      ...history,
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ];

    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      const replyText = typeof response?.text === 'string' ? response.text.trim() : '';

      if (!replyText) {
        throw new AppError(
          'Gemini returned an empty response. Please try rephrasing your prompt.',
          502,
          'EMPTY_AI_RESPONSE'
        );
      }

      return {
        reply: replyText,
        model,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      const status = error?.status || error?.statusCode;
      const rawMessage = typeof error?.message === 'string' ? error.message : '';

      if (/free tier is not available|billing/i.test(rawMessage)) {
        throw new AppError(
          'Gemini API free tier is not available for this Google Cloud project. Create a key in a free-tier Google AI Studio project or enable billing at https://aistudio.google.com/billing.',
          403,
          'AI_BILLING_REQUIRED'
        );
      }

      if (status === 401 || status === 403 || /api key/i.test(rawMessage)) {
        throw new AppError(
          'Gemini API authentication failed. Please verify the server GEMINI_API_KEY.',
          502,
          'AI_AUTH_ERROR'
        );
      }

      if (status === 429 || /quota|rate limit|resource_exhausted/i.test(rawMessage)) {
        throw new AppError(
          'Gemini API quota or rate limit reached. Please try again shortly.',
          429,
          'AI_QUOTA_EXCEEDED'
        );
      }

      throw new AppError(
        'Failed to get a response from Gemini AI. Please try again.',
        502,
        'AI_UPSTREAM_ERROR'
      );
    }
  }

  return { generateChatReply };
}

module.exports = { createGeminiService };
