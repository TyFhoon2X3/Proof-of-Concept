import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios'; // ดึง Axios Instance ที่เราตั้งค่าไว้มาใช้

function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/dashboard');
    }
  }, [navigate]);

  // จัดการการพิมพ์ในช่อง Input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // จัดการเมื่อกดปุ่ม เข้าสู่ระบบ (Submit Form)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 💡 ยิง API เข้าสู่ระบบ (ส่ง password ใน key password_hash ให้ตรงกับ Controller)
      const response = await api.post('/users/login', {
        username: formData.username,
        password_hash: formData.password,
      });

      // 1. เก็บ Token และข้อมูล User ไว้ใน localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // 2. ล็อกอินสำเร็จ นำทางไปหน้า Dashboard หรือ Application
      navigate('/dashboard');
    } catch (err) {
      console.error('❌ Login failed:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.iconWrap}>🔐</div>
        <h2 style={styles.title}>เข้าสู่ระบบ</h2>
        <p style={styles.subtitle}>ระบบจัดการทุนการศึกษา (Scholarship System)</p>

        {error && <div style={styles.errorMessage}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>ชื่อผู้ใช้ (Username)</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="กรอกชื่อผู้ใช้..."
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>รหัสผ่าน (Password)</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="กรอกรหัสผ่าน..."
              required
              style={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              backgroundColor: loading ? '#9bb5e7' : '#1d4ed8',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </button>
        </form>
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
    background: 'linear-gradient(180deg, #edf5ff 0%, #f7fafc 100%)',
    fontFamily: 'sans-serif',
    padding: '2rem 1rem',
  },
  card: {
    width: '100%',
    maxWidth: '430px',
    padding: '2.2rem 2rem',
    backgroundColor: '#ffffff',
    borderRadius: '18px',
    boxShadow: '0 10px 30px rgba(29, 78, 216, 0.12)',
    border: '1px solid #d9e6ff',
  },
  iconWrap: {
    width: '56px',
    height: '56px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '14px',
    background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
    fontSize: '1.8rem',
    margin: '0 auto 1rem',
  },
  title: {
    margin: '0 0 0.5rem 0',
    textAlign: 'center',
    color: '#0f172a',
    fontSize: '2rem',
    fontWeight: '700',
  },
  subtitle: {
    margin: '0 0 1.5rem 0',
    textAlign: 'center',
    color: '#475569',
    fontSize: '0.92rem',
    lineHeight: 1.6,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: '#334155',
  },
  input: {
    padding: '0.8rem 0.9rem',
    borderRadius: '10px',
    border: '1px solid #dbe3f0',
    fontSize: '1rem',
    outline: 'none',
    backgroundColor: '#f8fbff',
    color: '#0f172a',
    boxSizing: 'border-box',
  },
  button: {
    marginTop: '0.5rem',
    padding: '0.9rem',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: '700',
    transition: 'background-color 0.2s',
    boxShadow: '0 8px 18px rgba(29, 78, 216, 0.18)',
  },
  errorMessage: {
    padding: '0.8rem',
    backgroundColor: '#fff1f2',
    color: '#b91c1c',
    border: '1px solid #fecdd3',
    borderRadius: '8px',
    fontSize: '0.9rem',
    marginBottom: '1rem',
    textAlign: 'center',
    fontWeight: '600',
  },
};

export default Login;