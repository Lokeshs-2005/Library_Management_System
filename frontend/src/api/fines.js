import axios from './axios';

export const finesAPI = {
  getFines: async (params) => {
    const response = await axios.get('/fines', { params });
    return response.data;
  },
  
  getMemberFines: async (memberId) => {
    const response = await axios.get(`/fines/members/${memberId}`);
    return response.data;
  },
  
  payFine: async (id) => {
    const response = await axios.put(`/fines/${id}/pay`);
    return response.data;
  },
  
  waiveFine: async (id) => {
    const response = await axios.put(`/fines/${id}/waive`);
    return response.data;
  },

  getMyFines: async (params) => {
    const response = await axios.get('/fines/my-fines', { params });
    return response.data;
  },
};
