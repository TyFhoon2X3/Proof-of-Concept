import axios from 'axios';

// ดึงค่า URL จาก .env (หากหาไม่พบจะ fallback ไปที่ localhost:5000/api)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;