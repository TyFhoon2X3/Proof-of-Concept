import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Swal from 'sweetalert2';
import THAI_BANKS from '../constants/banks';



function ApplyScholarship() {
  const navigate = useNavigate();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    student_id: '',
    full_name: '',
    faculty_major: '',
    year_level: '1',
    gpax: '',
    email: '',
    scholarship_type_id: '',
    requested_amount: '',
    bank_name: '',
    bank_account_number: '',
    reason: '',

    pdpa_consent: false,
  });

  // โหลดประเภททุนการศึกษาเมื่อเปิดหน้าเว็บ
  useEffect(() => {
    api.get('/scholarship-types')
      .then((res) => {
        setTypes(res.data);
        if (res.data.length > 0) {
          setForm((prev) => ({ ...prev, scholarship_type_id: res.data[0].id }));
        }
      })
      .catch((err) => console.error('Error fetching types:', err));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.pdpa_consent) {
      setError('กรุณาติ๊กยินยอมเงื่อนไข PDPA ก่อนส่งข้อมูล');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/scholarship-applications', form);
      Swal.fire('สำเร็จ!', 'ยื่นคำขอทุนการศึกษาเรียบร้อยแล้ว!', 'success').then(() => {
        navigate('/status');
      });
    } catch (err) {
      console.error(err);
      Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'เกิดข้อผิดพลาดในการยื่นคำขอ', 'error');
    } finally {
      setLoading(false);
    }

  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.headerRow}>
          <div>
            <div style={styles.kicker}>Scholarship Form</div>
            <h2 style={styles.title}>📝 ฟอร์มยื่นคำขอทุนการศึกษา</h2>
          </div>
        </div>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.grid}>
            <div>
              <label style={styles.label}>รหัสนักศึกษา *</label>
              <input type="text" name="student_id" value={form.student_id} onChange={handleChange} required placeholder="เช่น 65010001" style={styles.input} />
            </div>
            <div>
              <label style={styles.label}>ชื่อ-นามสกุล *</label>
              <input type="text" name="full_name" value={form.full_name} onChange={handleChange} required placeholder="นาย/นางสาว..." style={styles.input} />
            </div>
            <div>
              <label style={styles.label}>คณะ / สาขาวิชา *</label>
              <input type="text" name="faculty_major" value={form.faculty_major} onChange={handleChange} required placeholder="เช่น วิทยาศาสตร์/วิทยาการคอมพิวเตอร์" style={styles.input} />
            </div>
            <div>
              <label style={styles.label}>ชั้นปี *</label>
              <select name="year_level" value={form.year_level} onChange={handleChange} style={styles.input}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((y) => <option key={y} value={y}>ชั้นปีที่ {y}</option>)}
              </select>
            </div>
            <div>
              <label style={styles.label}>เกรดเฉลี่ยสะสม (GPAX) *</label>
              <input type="number" step="0.01" min="0" max="4.00" name="gpax" value={form.gpax} onChange={handleChange} required placeholder="0.00 - 4.00" style={styles.input} />
            </div>
            <div>
              <label style={styles.label}>อีเมลติดต่อ *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="student@university.ac.th" style={styles.input} />
            </div>
            <div>
              <label style={styles.label}>ประเภททุนที่ต้องการขอ *</label>
              <select name="scholarship_type_id" value={form.scholarship_type_id} onChange={handleChange} style={styles.input}>
                {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label style={styles.label}>จำนวนเงินที่ขอ (บาท) *</label>
              <input type="number" name="requested_amount" value={form.requested_amount} onChange={handleChange} required placeholder="เช่น 15000" style={styles.input} />
            </div>
            <div style={styles.inputGroup}>
            <label style={styles.label}>ชื่อธนาคาร (สำหรับรับเงินโอน) <span style={styles.required}>*</span></label>
            <select
              name="bank_name"
              value={form.bank_name}
              onChange={handleChange}
              required
              style={styles.input}
            >
              <option value="">เลือกธนาคาร...</option>
              {THAI_BANKS.map((bank) => (
                <option key={bank} value={bank}>{bank}</option>
              ))}
            </select>
          </div>


          <div style={styles.inputGroup}>
            <label style={styles.label}>เลขที่บัญชีธนาคาร <span style={styles.required}>*</span></label>
            <input
              type="text"
              name="bank_account_number"
              value={form.bank_account_number} 
              onChange={handleChange} 
              required 
              placeholder="xxx-x-xxxxx-x" 
              style={styles.input} 
            />
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <label style={styles.label}>เหตุผลความจำเป็นในการขอรับทุน *</label>
            <textarea name="reason" value={form.reason} onChange={handleChange} rows="4" required placeholder="อธิบายเหตุผลหรือความเดือดร้อนทางการเงิน..." style={{ ...styles.input, width: '100%', minHeight: '110px', resize: 'vertical' }} />
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <input type="checkbox" id="pdpa" name="pdpa_consent" checked={form.pdpa_consent} onChange={handleChange} style={{ accentColor: '#1d4ed8', width: '18px', height: '18px' }} />
            <label htmlFor="pdpa" style={{ fontSize: '0.9rem', color: '#475569' }}>ข้าพเจ้ายินยอมให้จัดเก็บและใช้ข้อมูลส่วนบุคคลตามนโยบาย PDPA</label>
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'กำลังส่งข้อมูล...' : 'ส่งคำขอทุนการศึกษา'}
          </button>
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
    fontFamily: 'sans-serif',
  },
  card: {
    maxWidth: '880px',
    margin: '0 auto',
    padding: '2rem',
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    boxShadow: '0 10px 28px rgba(15, 23, 42, 0.08)',
    border: '1px solid #dfeaff',
  },
  headerRow: {
    marginBottom: '1.25rem',
  },
  kicker: {
    color: '#1d4ed8',
    fontWeight: '700',
    letterSpacing: '0.05em',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    marginBottom: '0.5rem',
  },
  title: {
    margin: 0,
    color: '#0f172a',
    fontSize: '2rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  label: { display: 'block', marginBottom: '0.35rem', fontWeight: '700', color: '#334155' },
  input: {
    width: '100%',
    padding: '0.8rem 0.9rem',
    borderRadius: '10px',
    border: '1px solid #dbe3f0',
    boxSizing: 'border-box',
    backgroundColor: '#f8fbff',
    color: '#0f172a',
    fontSize: '0.98rem',
    outline: 'none',
  },
  submitBtn: {
    marginTop: '1.5rem',
    width: '100%',
    padding: '0.9rem',
    background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 10px 20px rgba(37, 99, 235, 0.2)',
  },
  errorBox: {
    padding: '0.9rem 1rem',
    backgroundColor: '#fff1f2',
    color: '#b91c1c',
    borderRadius: '10px',
    marginBottom: '1rem',
    border: '1px solid #fecdd3',
    fontWeight: '600',
  }
};

export default ApplyScholarship;