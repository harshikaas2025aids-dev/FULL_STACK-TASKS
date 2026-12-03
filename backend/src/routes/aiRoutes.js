const express = require('express');
const { validateChatRequest } = require('../middleware/validateChat');
const { createChatRateLimiter } = require('../middleware/rateLimiter');
const { createGeminiService } = require('../services/geminiService');

function createAiRouter(options = {}) {
  const router = express.Router();
  const rateLimiter = options.rateLimiter ?? createChatRateLimiter();
  const geminiService = options.geminiService ?? createGeminiService();

  router.post('/chat', rateLimiter, validateChatRequest, async (req, res, next) => {
    try {
      const { message, history } = req.validatedChat;
      const result = await geminiService.generateChatReply({ message, history });

      return res.status(200).json({
        success: true,
        reply: result.reply,
        model: result.model,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createAiRouter };
