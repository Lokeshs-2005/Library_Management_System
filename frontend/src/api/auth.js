import axios from './axios';

export const authAPI = {
  login: async (email, password) => {
    const response = await axios.post('/auth/login', { email, password });
    return response.data;
  },
  
  register: async (userData) => {
    const response = await axios.post('/auth/register', userData);
    return response.data;
  },
  
  logout: async () => {
    const response = await axios.post('/auth/logout');
    return response.data;
  },
  
  refresh: async (refreshToken) => {
    const response = await axios.post('/auth/refresh', { refreshToken });
    return response.data;
  },
};
