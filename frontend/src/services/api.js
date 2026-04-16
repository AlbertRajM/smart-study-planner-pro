import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const formatApiError = (error) => {
  const data = error.response?.data;
  if (data?.message) return data.message;
  if (data?.detail) {
    if (typeof data.detail === 'string') return data.detail;
    if (Array.isArray(data.detail)) return data.detail.map(e => e.msg || JSON.stringify(e)).join(' ');
  }
  return error.message || 'An error occurred';
};

export default api;