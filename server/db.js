const { Pool } = require('pg');

// ดึงค่า DATABASE_URL ที่ Docker แอบส่งมาให้เบื้องหลัง
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// ทดสอบการเชื่อมต่อ
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ เชื่อมต่อ PostgreSQL ล้มเหลว:', err.stack);
  } else {
    console.log('✅ เชื่อมต่อกับ PostgreSQL Container สำเร็จแล้ว!');
    release();
  }
});

module.exports = pool;