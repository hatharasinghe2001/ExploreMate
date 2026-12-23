import axios from 'axios';

export const TOKEN_KEY = 'exploremate_token';

// In development Vite proxies /api to the backend (see vite.config.js).
// Set VITE_API_URL to point at a different backend.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  let token = null;
  try {
    token = localStorage.getItem(TOKEN_KEY);
  } catch {
    // Storage unavailable (private mode etc.): continue without a token.
  }
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Pulls the server's message out of an axios error.
export function getErrorMessage(error, fallback = 'Something went wrong') {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.request && !error.response) return 'Cannot reach the server. Is the backend running?';
  return fallback;
}

export default api;

// Uploaded images are stored as "/uploads/…" paths on the backend. In dev the
// Vite proxy serves them; with VITE_API_URL set they're loaded from that server.
export function resolveImageUrl(url) {
  if (!url?.startsWith('/uploads/')) return url;
  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl) return url;
  try {
    return new URL(url, apiUrl).toString();
  } catch {
    return url;
  }
}
