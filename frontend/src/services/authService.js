import api from './api';

export const authService = {
  register: async (name, email, password) => {
    const { data } = await api.post('/api/auth/register', { name, email, password });
    return data;
  },

  login: async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    return data;
  },

  logout: async () => {
    await api.post('/api/auth/logout');
  },

  getMe: async () => {
    const { data } = await api.get('/api/auth/me');
    return data;
  },

  refresh: async () => {
    const { data } = await api.post('/api/auth/refresh');
    return data;
  }
};