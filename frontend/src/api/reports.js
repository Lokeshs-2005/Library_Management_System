import axios from './axios';

export const reportsAPI = {
  getDashboard: async () => {
    const response = await axios.get('/reports/dashboard');
    return response.data;
  },
  
  getTopBooks: async (limit = 10) => {
    const response = await axios.get('/reports/top-books', { params: { limit } });
    return response.data;
  },
  
  getOverdueReport: async () => {
    const response = await axios.get('/reports/overdue');
    return response.data;
  },
  
  getFineRevenue: async (startDate, endDate) => {
    const response = await axios.get('/reports/fines-revenue', {
      params: { startDate, endDate },
    });
    return response.data;
  },
  
  getNewMembers: async (startDate, endDate) => {
    const response = await axios.get('/reports/new-members', {
      params: { startDate, endDate },
    });
    return response.data;
  },
  
  getBorrowingTrends: async (days = 30) => {
    const response = await axios.get('/reports/borrowing-trends', {
      params: { days },
    });
    return response.data;
  },
};
