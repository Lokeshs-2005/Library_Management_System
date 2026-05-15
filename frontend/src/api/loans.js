import axios from './axios';

export const loansAPI = {
  getLoans: async (params) => {
    const response = await axios.get('/loans', { params });
    return response.data;
  },
  
  issueLoan: async (loanData) => {
    const response = await axios.post('/loans/issue', loanData);
    return response.data;
  },
  
  returnLoan: async (id) => {
    const response = await axios.put(`/loans/${id}/return`);
    return response.data;
  },
  
  renewLoan: async (id) => {
    const response = await axios.put(`/loans/${id}/renew`);
    return response.data;
  },
  
  getOverdueLoans: async () => {
    const response = await axios.get('/loans/overdue');
    return response.data;
  },

  getMyLoans: async (params) => {
    const response = await axios.get('/loans/my-loans', { params });
    return response.data;
  },
};
