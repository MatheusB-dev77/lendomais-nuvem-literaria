import axios from 'axios';

// Ordem de prioridade da URL da API:
// 1) window.__ENV__.VITE_API_URL -> gerado pelo container no start (Render "Existing Image")
// 2) import.meta.env.VITE_API_URL -> definido no build (npm run build / --build-arg)
// 3) fallback local para desenvolvimento
const runtimeUrl =
  typeof window !== 'undefined' && window.__ENV__ && window.__ENV__.VITE_API_URL;

const baseURL = (
  runtimeUrl ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:3001/api'
).replace(/\/$/, '');

const api = axios.create({ baseURL });

export const bookService = {
  async getAll() {
    const response = await api.get('/books');
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/books/${id}`);
    return response.data;
  },

  async create(bookData) {
    const response = await api.post('/books', bookData);
    return response.data;
  },

  async update(id, bookData) {
    const response = await api.put(`/books/${id}`, bookData);
    return response.data;
  },

  async remove(id) {
    await api.delete(`/books/${id}`);
  },
};
