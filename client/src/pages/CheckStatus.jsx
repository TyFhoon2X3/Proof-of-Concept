import React, { useState } from 'react';
import api from '../api/axios';

function CheckStatus() {
  const [studentId, setStudentId] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!studentId.trim()) return;

    setLoading(true);
    setSearched(true);

    try {
      const res = await api.get(`/scholarship-applications?student_id=${studentId}`);
      setResults(res.data.filter(app => app.student_id === studentId.trim()));
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status, updatedAt) => {
    const updatedDate = updatedAt ? new Date(updatedAt).toLocaleDateString('th-TH') : null;

    switch (status) {
      case 'APPROVED':
        return (
          <span style={{ ...styles.badge, backgroundColor: '#c6f6d5', color: '#22543d' }}>
            ✅ อนุมัติแล้ว{updatedDate ? ` • อัปเดตเมื่อ: ${updatedDate}` : ''}
          </span>
        );
      case 'REJECTED':
        return (
          <span style={{ ...styles.badge, backgroundColor: '#fed7d7', color: '#742a2a' }}>
            ❌ ไม่อนุมัติ{updatedDate ? ` • อัปเดตเมื่อ: ${updatedDate}` : ''}
          </span>
        );
      default:
        return <span style={{ ...styles.badge, backgroundColor: '#feebc8', color: '#744210' }}>⏳ กำลังพิจารณา</span>;
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.headerWrap}>
          <div style={styles.iconBadge}>🔍</div>
          <h2 style={styles.title}>ตรวจสอบสถานะทุนการศึกษา</h2>
        </div>

        <form onSubmit={handleSearch} style={styles.searchForm}>
          <input
            type="text"
            placeholder="กรอกรหัสนักศึกษา (เช่น 65010001)"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            style={styles.searchInput}
            required
          />
          <button type="submit" style={styles.searchBtn}>{loading ? 'กำลังค้นหา...' : 'ค้นหา'}</button>
        </form>

        {searched && (
          <div>
            {results && results.length > 0 ? (
              results.map((item) => (
                <div key={item.id} style={styles.itemCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, color: '#0f172a' }}>{item.scholarship_type_name || 'ทุนการศึกษา'}</h3>
                    {getStatusBadge(item.status, item.updated_at)}
                  </div>
                  <p style={{ margin: '0.8rem 0', color: '#475569', lineHeight: 1.6 }}>
                    <strong>ชื่อผู้ขอ:</strong> {item.full_name} | <strong>จำนวนเงิน:</strong> {Number(item.requested_amount).toLocaleString()} บาท
                  </p>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                    ยื่นคำขอเมื่อ: {new Date(item.created_at).toLocaleDateString('th-TH')}
                  </p>
                 
                  {(item.reason || item.remarks) && (
                    <div style={styles.remarkBox}>
                      {item.reason && (
                        <div style={{ marginBottom: item.remarks ? '0.35rem' : 0 }}>
                          <strong>เหตุผล:</strong> {item.reason}
                        </div>
                      )}
                      {item.remarks && (
                        <div>
                          <strong>หมายเหตุจากเจ้าหน้าที่:</strong> {item.remarks}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p style={{ textAlign: 'center', color: '#718096', padding: '1rem 0 0' }}>ไม่พบข้อมูลคำขอทุนของรหัสนักศึกษานี้</p>
            )}
          </div>
        )}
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
    maxWidth: '760px',
    margin: '0 auto',
    padding: '2rem',
    backgroundColor: '#fff',
    borderRadius: '20px',
    boxShadow: '0 10px 28px rgba(15, 23, 42, 0.08)',
    border: '1px solid #dfeaff',
  },
  headerWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
    marginBottom: '1.25rem',
  },
  iconBadge: {
    width: '46px',
    height: '46px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '12px',
    background: '#e0ecff',
    fontSize: '1.5rem',
  },
  title: { margin: 0, color: '#0f172a', fontSize: '1.9rem' },
  searchForm: { display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' },
  searchInput: {
    flex: 1,
    minWidth: '220px',
    padding: '0.8rem 0.9rem',
    borderRadius: '10px',
    border: '1px solid #dbe3f0',
    fontSize: '1rem',
    backgroundColor: '#f8fbff',
    color: '#0f172a',
  },
  searchBtn: {
    padding: '0.8rem 1.5rem',
    background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 8px 18px rgba(37, 99, 235, 0.18)',
  },
  itemCard: {
    padding: '1.2rem',
    border: '1px solid #dfeaff',
    borderRadius: '14px',
    marginBottom: '1rem',
    backgroundColor: '#f8fbff',
  },
  badge: { padding: '0.38rem 0.8rem', borderRadius: '999px', fontSize: '0.82rem', fontWeight: '700' },
  remarkBox: { marginTop: '0.8rem', padding: '0.8rem 0.9rem', backgroundColor: '#edf2ff', borderRadius: '10px', fontSize: '0.9rem', color: '#334155' }
};

export default CheckStatus;