import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT access token to every outgoing request.
// Reads from localStorage on each request so it always picks up the latest token
// after login/logout without needing to reload the page.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosClient;

export function mediaUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return 'http://localhost:8000/' + path.replace(/^\//, '');
}
