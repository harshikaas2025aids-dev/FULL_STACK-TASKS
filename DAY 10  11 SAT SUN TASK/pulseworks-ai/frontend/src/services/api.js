import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const userApi = {
  getAll: (params) => api.get('/users', { params }).then((r) => r.data),
  getMembers: () => api.get('/users/members').then((r) => r.data),
  getById: (id) => api.get(`/users/${id}`).then((r) => r.data),
  update: (id, payload) => api.patch(`/users/${id}`, payload).then((r) => r.data),
  updateStatus: (id, isActive) =>
    api.patch(`/users/${id}/status`, { isActive }).then((r) => r.data),
};

export const taskApi = {
  list: (params) => api.get('/tasks', { params }).then((r) => r.data),
  get: (id) => api.get(`/tasks/${id}`).then((r) => r.data),
  create: (payload) => api.post('/tasks', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/tasks/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),
  assign: (id, assignedTo) =>
    api.post(`/tasks/${id}/assign`, { assignedTo }).then((r) => r.data),
};

export const uploadApi = {
  uploadAttachment: (taskId, file) => {
    const formData = new FormData();
    formData.append('taskId', taskId);
    formData.append('file', file);
    return api
      .post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  deleteAttachment: (taskId, attachmentId) =>
    api.delete(`/uploads/${taskId}/${attachmentId}`).then((r) => r.data),
};

export const aiApi = {
  summarize: (taskId) => api.post('/ai/summarize', { taskId }).then((r) => r.data),
  askDocuments: (taskId, question) =>
    api.post('/ai/ask-documents', { taskId, question }).then((r) => r.data),
};

export const notificationApi = {
  list: (params) => api.get('/notifications', { params }).then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data),
};

export const chatApi = {
  getMessages: (conversationId) =>
    api.get(`/chat/${conversationId}/messages`).then((r) => r.data),
  sendMessage: (conversationId, content) =>
    api.post(`/chat/${conversationId}/messages`, { content }).then((r) => r.data),
};

export const analyticsApi = {
  dashboard: () => api.get('/analytics/dashboard').then((r) => r.data),
};

export const activityApi = {
  list: (params) => api.get('/activities', { params }).then((r) => r.data),
};

export const workspaceApi = {
  get: () => api.get('/workspace').then((r) => r.data),
  update: (payload) => api.patch('/workspace', payload).then((r) => r.data),
};
