import axios from './axios';

export const reservationsAPI = {
  getReservations: async (params) => {
    const response = await axios.get('/reservations', { params });
    return response.data;
  },
  
  createReservation: async (bookId) => {
    const response = await axios.post('/reservations', { bookId });
    return response.data;
  },
  
  cancelReservation: async (id) => {
    const response = await axios.put(`/reservations/${id}/cancel`);
    return response.data;
  },
  
  getBookQueue: async (bookId) => {
    const response = await axios.get(`/reservations/books/${bookId}/queue`);
    return response.data;
  },
};
