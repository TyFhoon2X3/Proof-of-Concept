import React, { useState, useEffect } from 'react';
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
  const [users, setUsers] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch all registered staff members
  const fetchUsers = async () => {
    setFetching(true);
    setErrorMsg('');
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
      const msg = err.response?.data?.message || err.message || 'ไม่สามารถดึงข้อมูลพนักงานได้';
      setErrorMsg(msg);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Correct endpoint: '/users/register'
      const res = await api.post('/users/register', form);

      await Swal.fire({
        icon: 'success',
        title: 'สร้างผู้ใช้สำเร็จ',
        text: `สร้างบัญชีผู้ใช้ "${res.data.username}" เรียบร้อยแล้ว`,
        confirmButtonColor: '#2563eb',
      });

      // Clear form & refresh user list
      setForm(initialForm);
      fetchUsers();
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

  // Filter staff members based on search query
  const filteredUsers = users.filter((user) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return (
      user.full_name?.toLowerCase().includes(term) ||
      user.username?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term)
    );
  });

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <div style={styles.pageWrap}>
        
        {/* Left Column: Register Form */}
        <div style={styles.formPanel}>
          <div style={styles.header}>
            <div style={styles.kicker}>User Registration</div>
            <h2 style={styles.title}>👤 เพิ่มผู้ใช้งานใหม่</h2>
            <p style={styles.subtitle}>กรอกข้อมูลเพื่อสร้างบัญชีผู้ใช้งานระบบ</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formStack}>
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
              <div style={styles.formGroup}>
                <label style={styles.label}>รหัสผ่าน (Password) *</label>
                <input
                  type="password"
                  name="password_hash"
                  value={form.password_hash}
                  onChange={handleChange}
                  placeholder="ตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร"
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

        {/* Right Column: User List */}
        <div style={styles.listPanel}>
          <div style={styles.header}>
            <div style={styles.kicker}>Staff Members</div>
            <h2 style={styles.title}>📋 รายชื่อพนักงานทั้งหมด</h2>
            <p style={styles.subtitle}>
              มีเจ้าหน้าที่พนักงานในระบบทั้งหมด {users.length} คน
            </p>
          </div>

          {/* Search bar */}
          <div style={styles.searchContainer}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="ค้นหาด้วย ชื่อ-นามสกุล, ชื่อผู้ใช้ หรืออีเมล..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                style={styles.clearSearchBtn}
              >
                ล้างคำค้น
              </button>
            )}
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div style={styles.errorAlert}>
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Table list */}
          {fetching ? (
            <div style={styles.loadingContainer}>
              <div style={styles.spinner}></div>
              <p style={styles.loadingText}>กำลังโหลดรายชื่อพนักงาน...</p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>ชื่อ-นามสกุล</th>
                    <th style={styles.th}>ชื่อผู้ใช้</th>
                    <th style={styles.th}>อีเมล</th>
                    <th style={styles.th}>บทบาท</th>
                    <th style={styles.th}>วันที่ลงทะเบียน</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr key={user.id} style={styles.tr}>
                        <td style={styles.td}>#{user.id}</td>
                        <td style={{ ...styles.td, fontWeight: '600', color: '#0f172a' }}>
                          {user.full_name}
                        </td>
                        <td style={styles.td}>{user.username}</td>
                        <td style={styles.td}>{user.email}</td>
                        <td style={styles.td}>
                          <span style={styles.roleBadge}>{user.role}</span>
                        </td>
                        <td style={{ ...styles.td, color: '#64748b', fontSize: '0.85rem' }}>
                          {user.created_at
                            ? new Date(user.created_at).toLocaleDateString('th-TH', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              }) + ' น.'
                            : '-'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={styles.noData}>
                        ไม่พบข้อมูลพนักงานที่ค้นหา
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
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
  pageWrap: {
    width: '100%',
    maxWidth: '1200px',
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: '1.5rem',
    alignItems: 'stretch',
  },
  formPanel: {
    flex: '1 1 380px',
    backgroundColor: '#ffffff',
    borderRadius: '18px',
    padding: '2rem',
    boxShadow: '0 10px 28px rgba(15, 23, 42, 0.05)',
    border: '1px solid #dfeaff',
    boxSizing: 'border-box',
  },
  listPanel: {
    flex: '2 1 650px',
    backgroundColor: '#ffffff',
    borderRadius: '18px',
    padding: '2rem',
    boxShadow: '0 10px 28px rgba(15, 23, 42, 0.05)',
    border: '1px solid #dfeaff',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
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
  formStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.1rem',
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
  searchContainer: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#f8fbff',
    border: '1px solid #dbe3f0',
    borderRadius: '10px',
    padding: '0 0.8rem',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  searchIcon: {
    fontSize: '1rem',
    color: '#94a3b8',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    width: '100%',
    padding: '0.75rem 0',
    fontSize: '0.95rem',
    color: '#0f172a',
  },
  clearSearchBtn: {
    background: 'none',
    border: 'none',
    color: '#e53e3e',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  },
  tableWrapper: {
    width: '100%',
    overflowX: 'auto',
    borderRadius: '12px',
    border: '1px solid #edf2f7',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.92rem',
  },
  th: {
    backgroundColor: '#f8fafc',
    color: '#475569',
    fontWeight: '700',
    padding: '0.9rem 1rem',
    borderBottom: '2px solid #edf2f7',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '0.9rem 1rem',
    borderBottom: '1px solid #edf2f7',
    color: '#334155',
    whiteSpace: 'nowrap',
  },
  tr: {
    borderBottom: '1px solid #edf2f7',
  },
  roleBadge: {
    display: 'inline-block',
    padding: '0.2rem 0.5rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: '700',
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
  },
  noData: {
    textAlign: 'center',
    color: '#64748b',
    padding: '2.5rem 1rem',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 1rem',
    gap: '1rem',
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '3px solid #e2e8f0',
    borderTop: '3px solid #1d4ed8',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    margin: 0,
    color: '#64748b',
    fontSize: '0.95rem',
  },
  errorAlert: {
    padding: '0.9rem 1.1rem',
    borderRadius: '10px',
    backgroundColor: '#fef2f2',
    color: '#991b1b',
    border: '1px solid #fee2e2',
    marginBottom: '1rem',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
};

export default RegisterAdmin;