import React, { useState, useEffect } from 'react'; // 👈 เพิ่ม React เข้ามาตรงนี้ครับ
import axios from 'axios';

function App() {
  const [dbStatus, setDbStatus] = useState('กำลังเชื่อมต่อระบบ...');

  useEffect(() => {
    // ยิง API ไปทดสอบความพร้อมของ Express + PostgreSQL
    axios.get('http://localhost:5000/api/test-db')
      .then((response) => {
        setDbStatus(`✅ ${response.data.message} (เวลาใน DB: ${new Date(response.data.time).toLocaleString()})`);
      })
      .catch((error) => {
        console.error('Error connecting to backend:', error);
        setDbStatus('❌ ไม่สามารถเชื่อมต่อกับ Express Backend ได้');
      });
  }, []);

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem', textAlign: 'center' }}>
      <h1>📋 Task Board Application</h1>
      <p>ระบบจัดการงานด้วย PERN Stack + Docker</p>
      
      <div style={{ 
        marginTop: '2rem', 
        padding: '1rem', 
        border: '1px solid #ccc', 
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
      }}>
        <h3>สถานะการเชื่อมต่อระบบ:</h3>
        <p>{dbStatus}</p>
      </div>
    </div>
  );
}

export default App;