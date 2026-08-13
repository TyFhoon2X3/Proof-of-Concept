import React, { useEffect, useState } from 'react';
import api from '../api/axios';

function ScholarshipTypeManagement() {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const fetchTypes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/scholarship-types');
      setTypes(res.data);
    } catch (err) {
      console.error('Error loading scholarship types:', err);
      setMessage('ไม่สามารถโหลดข้อมูลประเภททุนได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTypes();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setMessage('กรุณากรอกชื่อประเภททุน');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      await api.post('/scholarship-types', {
        name: form.name.trim(),
        description: form.description.trim(),
      });

      setMessage('เพิ่มประเภททุนสำเร็จ');
      setForm({ name: '', description: '' });
      fetchTypes();
    } catch (err) {
      setMessage(err.response?.data?.message || 'ไม่สามารถเพิ่มประเภททุนได้');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.pageWrap}>
        <div style={styles.headerRow}>
          <div>
            <div style={styles.kicker}>Admin</div>
            <h2 style={styles.title}>จัดการประเภททุน</h2>
          </div>
        </div>

        <div style={styles.panel}>
          <h3 style={styles.panelTitle}>เพิ่มประเภททุนใหม่</h3>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>ชื่อประเภททุน</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="เช่น ทุนส่งเสริมการศึกษา"
                style={styles.input}
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>คำอธิบาย</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="4"
                placeholder="อธิบายรายละเอียดหรือเกณฑ์ของทุน"
                style={{ ...styles.input, minHeight: '110px', resize: 'vertical' }}
              />
            </div>

            <button type="submit" disabled={submitting} style={styles.primaryBtn}>
              {submitting ? 'กำลังเพิ่ม...' : 'เพิ่มประเภททุน'}
            </button>
          </form>

          {message && <div style={styles.message}>{message}</div>}
        </div>

        <div style={styles.panel}>
          <h3 style={styles.panelTitle}>ประเภททุนที่มีอยู่</h3>

          {loading ? (
            <p style={{ color: '#64748b', margin: 0 }}>กำลังโหลดข้อมูล...</p>
          ) : (
            <div style={styles.cardGrid}>
              {types.length > 0 ? (
                types.map((type) => (
                  <div key={type.id} style={styles.typeCard}>
                    <span style={styles.badge}>#{type.id}</span>
                    <h4 style={styles.typeName}>{type.name}</h4>
                    <p style={styles.typeDescription}>{type.description || 'ไม่มีคำอธิบาย'}</p>
                  </div>
                ))
              ) : (
                <p style={{ color: '#64748b', margin: 0 }}>ยังไม่มีประเภททุน</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: 'calc(100vh - 72px)',
    background: 'linear-gradient(180deg, #edf5ff 0%, #f7fafc 100%)',
    padding: '2rem',
    fontFamily: 'sans-serif',
  },
  pageWrap: {
    maxWidth: '1100px',
    margin: '0 auto',
    display: 'grid',
    gap: '1.5rem',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kicker: {
    color: '#1d4ed8',
    fontWeight: '700',
    letterSpacing: '0.05em',
    fontSize: '0.72rem',
    textTransform: 'uppercase',
    marginBottom: '0.3rem',
  },
  title: {
    margin: 0,
    color: '#0f172a',
    fontSize: '2rem',
  },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: '18px',
    border: '1px solid #dfeaff',
    boxShadow: '0 10px 28px rgba(15, 23, 42, 0.05)',
    padding: '1.5rem',
  },
  panelTitle: {
    margin: '0 0 1rem',
    color: '#0f172a',
    fontSize: '1.35rem',
  },
  form: {
    display: 'grid',
    gap: '1rem',
  },
  fieldGroup: {
    display: 'grid',
    gap: '0.5rem',
  },
  label: {
    fontWeight: '700',
    color: '#334155',
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    borderRadius: '10px',
    border: '1px solid #dbe3f0',
    backgroundColor: '#f8fbff',
    color: '#0f172a',
    padding: '0.8rem 0.9rem',
    fontSize: '0.98rem',
  },
  primaryBtn: {
    padding: '0.85rem 1.2rem',
    border: 'none',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)',
    color: '#ffffff',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 8px 18px rgba(37, 99, 235, 0.18)',
  },
  message: {
    marginTop: '1rem',
    padding: '0.8rem 1rem',
    borderRadius: '8px',
    backgroundColor: '#ecfdf5',
    color: '#166534',
    border: '1px solid #bbf7d0',
    fontWeight: '600',
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
  },
  typeCard: {
    backgroundColor: '#f8fbff',
    border: '1px solid #dfeaff',
    borderRadius: '14px',
    padding: '1rem',
  },
  badge: {
    display: 'inline-block',
    fontSize: '0.75rem',
    fontWeight: '700',
    color: '#1d4ed8',
    backgroundColor: '#e0ecff',
    padding: '0.3rem 0.6rem',
    borderRadius: '999px',
    marginBottom: '0.7rem',
  },
  typeName: {
    margin: '0 0 0.5rem',
    color: '#0f172a',
    fontSize: '1.1rem',
  },
  typeDescription: {
    margin: 0,
    color: '#475569',
    lineHeight: 1.6,
  },
};

export default ScholarshipTypeManagement;
