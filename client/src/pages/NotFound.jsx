import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.errorCode}>404</div>
        
        <h1 style={styles.title}>ไม่พบหน้าที่คุณค้นหา</h1>
        <p style={styles.description}>
          ขออภัย หน้าที่คุณต้องการไม่มีอยู่หรือถูกลบไปแล้ว
        </p>

    

        <div style={styles.buttonGroup}>
          <Link to="/" style={styles.primaryButton}>
            ↩️ กลับไปหน้าแรก
          </Link>
          <button 
            type="button"
            onClick={() => navigate(-1)} 
            style={styles.secondaryButton}
          >
            ⬅️ ย้อนกลับ
          </button>
        </div>

        <div style={styles.helpText}>
          <p>📧 หากมีปัญหา โปรดติดต่อผู้ดูแลระบบ</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 'calc(100vh - 72px)',
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fontFamily: 'sans-serif',
    padding: '2rem 1rem',
  },
  content: {
    textAlign: 'center',
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '3rem 2rem',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    maxWidth: '500px',
    width: '100%',
  },
  errorCode: {
    fontSize: '6rem',
    fontWeight: '900',
    color: '#667eea',
    margin: '0 0 1rem 0',
    lineHeight: '1',
    textShadow: '2px 2px 4px rgba(102, 126, 234, 0.2)',
  },
  title: {
    fontSize: '1.8rem',
    color: '#1a202c',
    margin: '0 0 0.8rem 0',
    fontWeight: '700',
  },
  description: {
    fontSize: '1rem',
    color: '#718096',
    margin: '0 0 2rem 0',
    lineHeight: '1.6',
  },
  illustration: {
    fontSize: '4rem',
    margin: '1.5rem 0',
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
    margin: '2rem 0',
  },
  primaryButton: {
    display: 'inline-block',
    padding: '0.8rem 2rem',
    backgroundColor: '#667eea',
    color: '#ffffff',
    textDecoration: 'none',
    borderRadius: '10px',
    fontWeight: '600',
    fontSize: '1rem',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
  },
  secondaryButton: {
    padding: '0.8rem 2rem',
    backgroundColor: '#e2e8f0',
    color: '#2d3748',
    border: '2px solid #cbd5e0',
    borderRadius: '10px',
    fontWeight: '600',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  helpText: {
    marginTop: '2rem',
    padding: '1rem',
    backgroundColor: '#f7fafc',
    borderRadius: '10px',
    fontSize: '0.9rem',
    color: '#4a5568',
    borderLeft: '4px solid #667eea',
  },
};

export default NotFound;
