import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  // ดึง token จาก localStorage
  const token = localStorage.getItem('token');
  
  // ดึง user data จาก localStorage
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  // ถ้าไม่มี token หรือ user ให้ไปที่ login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // ถ้า role ไม่ใช่ ADMIN ให้เปลี่ยนไปหน้า Welcome
  if (user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  // ถ้า token และ role ถูกต้อง ให้แสดง component
  return children;
};

export default ProtectedRoute;
