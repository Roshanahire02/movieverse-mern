import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('movieverse_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('movieverse_token');
      localStorage.removeItem('movieverse_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// Movies
export const moviesAPI = {
  getAll: (params) => API.get('/movies', { params }),
  getById: (id) => API.get(`/movies/${id}`),
  create: (data) => API.post('/movies', data),
  update: (id, data) => API.put(`/movies/${id}`, data),
  delete: (id) => API.delete(`/movies/${id}`),
};

// Reviews
export const reviewsAPI = {
  getByMovie: (movieId) => API.get(`/reviews/movie/${movieId}`),
  getAll: () => API.get('/reviews'),
  create: (data) => API.post('/reviews', data),
  update: (id, data) => API.put(`/reviews/${id}`, data),
  delete: (id) => API.delete(`/reviews/${id}`),
  toggleLike: (id) => API.put(`/reviews/${id}/like`),
};

// Users
export const usersAPI = {
  getProfile: () => API.get('/users/profile'),
  updateProfile: (data) => API.put('/users/profile', data),
  getWatchlist: () => API.get('/users/watchlist'),
  addToWatchlist: (movieId) => API.post(`/users/watchlist/${movieId}`),
  removeFromWatchlist: (movieId) => API.delete(`/users/watchlist/${movieId}`),
  getDashboard: () => API.get('/users/dashboard'),
  getAll: () => API.get('/users'),
  delete: (id) => API.delete(`/users/${id}`),
};

export default API;
