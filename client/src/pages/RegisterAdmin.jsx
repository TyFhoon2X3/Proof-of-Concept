import React, { useState } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';

function RegisterAdmin() {
  const initialForm = {
    username: '',
    email: '',
    password_hash: '',
    full_name: '',
    role: 'ADMIN',
  };

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ยิง API ไปที่ Endpoint (ปรับ path ตาม route หลังบ้านของคุณ)
      const res = await api.post('/users', form);

      await Swal.fire({
        icon: 'success',
        title: 'สร้างผู้ใช้สำเร็จ',
        text: `สร้างบัญชีผู้ใช้ "${res.data.username}" เรียบร้อยแล้ว`,
        confirmButtonColor: '#2563eb',
      });

      // ล้างฟอร์ม
      setForm(initialForm);
    } catch (err) {
      console.error('Error creating user:', err);
      const errorMessage =
        err.response?.data?.message || 'เกิดข้อผิดพลาดในการสร้างผู้ใช้งาน';
      
      Swal.fire({
        icon: 'error',
        title: 'ไม่สามารถสร้างผู้ใช้ได้',
        text: errorMessage,
        confirmButtonColor: '#e53e3e',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.kicker}>User Management</div>
          <h2 style={styles.title}>👤 เพิ่มผู้ใช้งานใหม่</h2>
          <p style={styles.subtitle}>กรอกข้อมูลเพื่อสร้างบัญชีผู้ใช้งานระบบ</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.grid}>
            {/* Username */}
            <div style={styles.formGroup}>
              <label style={styles.label}>ชื่อผู้ใช้ (Username) *</label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="เช่น somchai_admin"
                required
                style={styles.input}
              />
            </div>

            {/* Email */}
            <div style={styles.formGroup}>
              <label style={styles.label}>อีเมล (Email) *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="เช่น somchai@example.com"
                required
                style={styles.input}
              />
            </div>

            {/* Full Name */}
            <div style={styles.formGroup}>
              <label style={styles.label}>ชื่อ - นามสกุล *</label>
              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="เช่น สมชาย ใจดี"
                required
                style={styles.input}
              />
            </div>

            {/* Role */}
            <div style={styles.formGroup}>
              <label style={styles.label}>บทบาท (Role) *</label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="ADMIN">ผู้ดูแลระบบ (ADMIN)</option>
              </select>
            </div>

            {/* Password */}
            <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
              <label style={styles.label}>รหัสผ่าน (Password) *</label>
              <input
                type="password"
                name="password_hash"
                value={form.password_hash}
                onChange={handleChange}
                placeholder="ตั้งรหัสผ่านความยาวอย่างน้อย 6 ตัวอักษร"
                minLength={6}
                required
                style={styles.input}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={styles.actions}>
            <button
              type="button"
              onClick={() => setForm(initialForm)}
              style={styles.cancelBtn}
              disabled={loading}
            >
              ล้างข้อมูล
            </button>
            <button
              type="submit"
              style={{
                ...styles.primaryBtn,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
              disabled={loading}
            >
              {loading ? 'กำลังบันทึก...' : '+ บันทึกผู้ใช้งาน'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '2rem',
    minHeight: 'calc(100vh - 72px)',
    background: 'linear-gradient(180deg, #edf5ff 0%, #f7fafc 100%)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    fontFamily: 'sans-serif',
  },
  card: {
    width: '100%',
    maxWidth: '650px',
    backgroundColor: '#ffffff',
    borderRadius: '18px',
    padding: '2rem',
    boxShadow: '0 10px 28px rgba(15, 23, 42, 0.05)',
    border: '1px solid #dfeaff',
  },
  header: {
    marginBottom: '1.8rem',
    borderBottom: '1px solid #edf2f7',
    paddingBottom: '1rem',
  },
  kicker: {
    color: '#1d4ed8',
    fontWeight: '700',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    marginBottom: '0.3rem',
  },
  title: {
    margin: '0 0 0.4rem 0',
    color: '#0f172a',
    fontSize: '1.6rem',
  },
  subtitle: {
    margin: 0,
    color: '#64748b',
    fontSize: '0.9rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.2rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  label: {
    fontSize: '0.88rem',
    fontWeight: 'bold',
    color: '#475569',
  },
  input: {
    width: '100%',
    padding: '0.75rem 0.9rem',
    borderRadius: '10px',
    border: '1px solid #dbe3f0',
    backgroundColor: '#f8fbff',
    color: '#0f172a',
    fontSize: '0.95rem',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  cancelBtn: {
    padding: '0.75rem 1.4rem',
    background: '#f1f5f9',
    color: '#475569',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  primaryBtn: {
    padding: '0.75rem 1.5rem',
    background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '700',
    boxShadow: '0 6px 16px rgba(37, 99, 235, 0.2)',
  },
};

export default RegisterAdmin;