import axios from 'axios';

// withCredentials is required so the browser sends the httpOnly JWT cookie
// on every request — without this, the backend will see no cookie and
// authMiddleware will reject every protected call with 401.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

export default api;
