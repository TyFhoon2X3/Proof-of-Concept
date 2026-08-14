import axios from 'axios';

// ดึงค่า URL จาก .env (หากหาไม่พบจะ fallback ไปที่ localhost:5000/api)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: เพิ่ม token ใน Authorization header อัตโนมัติ
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;