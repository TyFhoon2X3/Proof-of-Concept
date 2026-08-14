import React from 'react';
import { Link } from 'react-router-dom';

function Welcome() {
  return (
    <div style={styles.container}>
      {/* Hero Section */}
      <main style={styles.hero}>
        <div style={styles.heroCard}>
          <span style={styles.badge}>Scholarship Portal</span>
          <h1 style={styles.heroTitle}>ยินดีต้อนรับนักศึกษาทุกคน</h1>
          <p style={styles.heroSubtitle}>
            ศูนย์รวมข้อมูลและการสมัครทุนการศึกษา มหาวิทยาลัย <br />
            ยื่นขอทุนการศึกษา ติดตามสถานะ และตรวจสอบประกาศผลได้ที่นี่
          </p>

          {/* Action Buttons */}
          <div style={styles.actionGroup}>
            <Link to="/apply" style={styles.primaryBtn}>
              📝 ยื่นคำขอทุนการศึกษา
            </Link>
            <Link to="/status" style={styles.secondaryBtn}>
              🔍 ตรวจสอบสถานะทุน
            </Link>
          </div>

        </div>

        {/* Feature Highlights */}
        <div style={styles.grid}>
          <div style={styles.featureCard}>
            <span style={{ fontSize: '2rem' }}>💰</span>
            <h3>ทุนขาดแคลนทุนทรัพย์</h3>
            <p>ช่วยเหลือค่าใช้จ่ายและค่าธรรมเนียมการศึกษาสำหรับนักศึกษาที่ขาดแคลน</p>
          </div>
          <div style={styles.featureCard}>
            <span style={{ fontSize: '2rem' }}>🏆</span>
            <h3>ทุนส่งเสริมการเรียนดี</h3>
            <p>สนับสนุนทุนการศึกษาสำหรับนักศึกษาที่มีผลการเรียนโดดเด่น (GPAX 3.50+)</p>
          </div>
          <div style={styles.featureCard}>
            <span style={{ fontSize: '2rem' }}>⚡</span>
            <h3>ทุนช่วยเหลือฉุกเฉิน</h3>
            <p>บรรเทาความเดือดร้อนกรณีประสบอุทกภัย วาตภัย หรือเหตุฉุกเฉินทางการเงิน</p>
          </div>
        </div>
      </main>
    </div>
  );
}

// Style ตกแต่งสวยงาม
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f7fafc',
    fontFamily: 'sans-serif',
    color: '#2d3748',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.2rem 2.5rem',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  logoGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
  },
  logoTitle: {
    margin: 0,
    fontSize: '1.3rem',
    color: '#1a202c',
  },
  loginBtn: {
    padding: '0.65rem 1.1rem',
    backgroundColor: '#1d4ed8',
    color: '#ffffff',
    textDecoration: 'none',
    borderRadius: '999px',
    fontWeight: '700',
    fontSize: '0.9rem',
    boxShadow: '0 6px 16px rgba(29, 78, 216, 0.18)',
  },
  hero: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '3rem 1.5rem',
  },
  heroCard: {
    textAlign: 'center',
    backgroundColor: '#ffffff',
    padding: '3.5rem 2rem',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    marginBottom: '3rem',
  },
  badge: {
    backgroundColor: '#ebf8ff',
    color: '#3182ce',
    padding: '0.3rem 0.9rem',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
  },
  heroTitle: {
    fontSize: '2.5rem',
    marginTop: '1rem',
    marginBottom: '1rem',
    color: '#1a202c',
  },
  heroSubtitle: {
    fontSize: '1.1rem',
    color: '#718096',
    lineHeight: '1.6',
    marginBottom: '2rem',
  },
  actionGroup: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    padding: '0.85rem 1.8rem',
    backgroundColor: '#3182ce',
    color: '#ffffff',
    textDecoration: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  secondaryBtn: {
    padding: '0.85rem 1.8rem',
    backgroundColor: '#e2e8f0',
    color: '#2d3748',
    textDecoration: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  featureCard: {
    backgroundColor: '#ffffff',
    padding: '1.8rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
  },
};

export default Welcome;