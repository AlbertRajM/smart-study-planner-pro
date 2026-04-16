import api from './api';

export const noteService = {
  getNotes: async () => {
    const { data } = await api.get('/api/notes');
    return data;
  },

  createNote: async (noteData) => {
    const { data } = await api.post('/api/notes', noteData);
    return data;
  },

  updateNote: async (id, updates) => {
    const { data } = await api.put(`/api/notes/${id}`, updates);
    return data;
  },

  deleteNote: async (id) => {
    await api.delete(`/api/notes/${id}`);
  }
};