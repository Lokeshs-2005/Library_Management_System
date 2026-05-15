import axios from './axios';

export const membersAPI = {
  getMembers: async (params) => {
    const response = await axios.get('/members', { params });
    return response.data;
  },
  
  getMemberById: async (id) => {
    const response = await axios.get(`/members/${id}`);
    return response.data;
  },
  
  createMember: async (memberData) => {
    const response = await axios.post('/members', memberData);
    return response.data;
  },
  
  updateMember: async (id, memberData) => {
    const response = await axios.put(`/members/${id}`, memberData);
    return response.data;
  },
  
  deleteMember: async (id) => {
    const response = await axios.delete(`/members/${id}`);
    return response.data;
  },
  
  getMemberHistory: async (id, params) => {
    const response = await axios.get(`/members/${id}/history`, { params });
    return response.data;
  },
};
