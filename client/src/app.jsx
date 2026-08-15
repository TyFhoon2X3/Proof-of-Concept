import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Welcome from './pages/Welcome';
import ApplyScholarship from './pages/ApplyScholarship';
import CheckStatus from './pages/CheckStatus';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminApplications from './pages/AdminApplications';
import ScholarshipTypeManagement from './pages/ScholarshipTypeManagement';
import NotFound from './pages/NotFound';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RegisterAdmin from './pages/RegisterAdmin';

function AppLayout() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/login';

  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        {/* ฝั่งนักศึกษา (Public) */}
        <Route path="/" element={<Welcome />} />
        <Route path="/apply" element={<ApplyScholarship />} />
        <Route path="/status" element={<CheckStatus />} />

        {/* ฝั่งเจ้าหน้าที่ (Admin / Auth) */}
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/applications" element={<ProtectedRoute><AdminApplications /></ProtectedRoute>} />
        <Route path="/scholarship-types" element={<ProtectedRoute><ScholarshipTypeManagement /></ProtectedRoute>} />
        {/* Admin Role */}
        <Route path="/admin/register" element={<ProtectedRoute><RegisterAdmin /></ProtectedRoute>} />

        {/* 404 Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;