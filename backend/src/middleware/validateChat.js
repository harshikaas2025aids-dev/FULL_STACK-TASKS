const { AppError } = require('../utils/AppError');

const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_ITEMS = 30;
const ALLOWED_ROLES = new Set(['user', 'assistant', 'model']);

function validateChatRequest(req, _res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError('Request body must be a JSON object.', 400, 'INVALID_BODY'));
  }

  const rawMessage = body.message;
  if (typeof rawMessage !== 'string') {
    return next(new AppError('The "message" field is required and must be a string.', 400, 'INVALID_MESSAGE'));
  }

  const message = rawMessage.trim();
  if (!message) {
    return next(new AppError('Message cannot be empty.', 400, 'EMPTY_MESSAGE'));
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return next(
      new AppError(
        `Message exceeds the maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
        400,
        'MESSAGE_TOO_LONG'
      )
    );
  }

  const rawHistory = body.history;
  let normalizedHistory = [];

  if (rawHistory !== undefined) {
    if (!Array.isArray(rawHistory)) {
      return next(new AppError('The "history" field must be an array.', 400, 'INVALID_HISTORY'));
    }

    if (rawHistory.length > MAX_HISTORY_ITEMS) {
      return next(
        new AppError(
          `Conversation history cannot exceed ${MAX_HISTORY_ITEMS} messages.`,
          400,
          'HISTORY_TOO_LONG'
        )
      );
    }

    normalizedHistory = [];
    for (let i = 0; i < rawHistory.length; i += 1) {
      const entry = rawHistory[i];
      if (!entry || typeof entry !== 'object') {
        return next(new AppError(`History item at index ${i} must be an object.`, 400, 'INVALID_HISTORY_ITEM'));
      }

      const role = typeof entry.role === 'string' ? entry.role.toLowerCase().trim() : '';
      const text = typeof entry.content === 'string'
        ? entry.content.trim()
        : typeof entry.text === 'string'
          ? entry.text.trim()
          : '';

      if (!ALLOWED_ROLES.has(role)) {
        return next(
          new AppError(
            `Invalid role "${entry.role}" in history at index ${i}. Expected "user", "assistant", or "model".`,
            400,
            'INVALID_HISTORY_ROLE'
          )
        );
      }

      if (!text) {
        continue;
      }

      if (text.length > MAX_MESSAGE_LENGTH * 2) {
        return next(
          new AppError(`History message at index ${i} is too long.`, 400, 'HISTORY_ITEM_TOO_LONG')
        );
      }

      normalizedHistory.push({
        role: role === 'assistant' ? 'model' : role,
        parts: [{ text }],
      });
    }
  }

  req.validatedChat = {
    message,
    history: normalizedHistory,
  };

  return next();
}

module.exports = {
  validateChatRequest,
  MAX_MESSAGE_LENGTH,
  MAX_HISTORY_ITEMS,
};
