import { api } from './apiClient';

export const authApi = {
  login: async (email, password, portalRole = null) => {
    return api.post('/auth/login', { email, password, portalRole });
  },

  register: async (userData) => {
    return api.post('/auth/register', userData);
  },

  getMe: async () => {
    return api.get('/auth/me');
  },

  logout: async () => {
    return api.post('/auth/logout');
  },

  activate: async (token, password) => {
    return api.post('/auth/activate', { token, password });
  },

  forgotPassword: async (email) => {
    return api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token, password) => {
    return api.post('/auth/reset-password', { token, password });
  },

  get2faStatus: async () => {
    return api.get('/auth/2fa/status');
  },

  setup2fa: async () => {
    return api.post('/auth/2fa/setup');
  },

  verify2fa: async (code) => {
    return api.post('/auth/2fa/verify', { code });
  },

  verify2faSession: async ({ code, backupCode }) => {
    return api.post('/auth/2fa/verify-session', { code, backupCode });
  },

  regenerateBackupCodes: async () => {
    return api.post('/auth/2fa/backup-codes');
  },

  disable2fa: async () => {
    return api.post('/auth/2fa/disable');
  },
};
