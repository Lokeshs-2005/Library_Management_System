import axios from './axios';

export const booksAPI = {
  getBooks: async (params) => {
    const response = await axios.get('/books', { params });
    return response.data;
  },
  
  getBookById: async (id) => {
    const response = await axios.get(`/books/${id}`);
    return response.data;
  },
  
  createBook: async (bookData) => {
    const response = await axios.post('/books', bookData);
    return response.data;
  },
  
  updateBook: async (id, bookData) => {
    const response = await axios.put(`/books/${id}`, bookData);
    return response.data;
  },
  
  deleteBook: async (id) => {
    const response = await axios.delete(`/books/${id}`);
    return response.data;
  },
  
  uploadCover: async (id, file) => {
    const formData = new FormData();
    formData.append('cover', file);
    const response = await axios.post(`/books/${id}/cover`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
