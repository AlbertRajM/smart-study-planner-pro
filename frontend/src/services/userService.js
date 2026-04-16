import api from './api';

export const userService = {
  getProfile: async () => {
    const { data } = await api.get('/api/user/profile');
    return data;
  },

  updateProfile: async (updates) => {
    const { data } = await api.put('/api/user/profile', updates);
    return data;
  }
};