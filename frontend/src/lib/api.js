const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const MAX_MESSAGE_LENGTH = 4000;

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  if (!response.ok) {
    throw new ApiError('Backend health check failed.', { status: response.status });
  }
  return response.json();
}

export async function sendChatMessage({ message, history = [], signal }) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, history }),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError(
      'Unable to reach the backend server. Make sure Express is running on port 5000.',
      { status: 0, code: 'NETWORK_ERROR' }
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errorMessage =
      data?.error?.message ||
      (response.status === 429
        ? 'Rate limit exceeded. Please wait a moment before sending another message.'
        : 'Something went wrong while generating a response.');

    throw new ApiError(errorMessage, {
      status: response.status,
      code: data?.error?.code || 'REQUEST_FAILED',
    });
  }

  return data;
}
