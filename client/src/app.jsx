import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Welcome from './pages/Welcome';
import ApplyScholarship from './pages/ApplyScholarship';
import CheckStatus from './pages/CheckStatus';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminApplications from './pages/AdminApplications';
import ScholarshipTypeManagement from './pages/ScholarshipTypeManagement';
import Navbar from './components/Navbar';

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
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/applications" element={<AdminApplications />} />
        <Route path="/scholarship-types" element={<ScholarshipTypeManagement />} />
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