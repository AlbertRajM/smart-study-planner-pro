import api from './api';

export const taskService = {
  getTasks: async (filter = 'all', sort = 'date') => {
    const { data } = await api.get('/api/tasks', { params: { filter, sort } });
    return data;
  },

  createTask: async (taskData) => {
    const { data } = await api.post('/api/tasks', taskData);
    return data;
  },

  updateTask: async (id, updates) => {
    const { data } = await api.put(`/api/tasks/${id}`, updates);
    return data;
  },

  deleteTask: async (id) => {
    await api.delete(`/api/tasks/${id}`);
  }
};