const pool = require('./server/db');

async function alterTable() {
  try {
    const res = await pool.query(`
      ALTER TABLE scholarship_applications 
      ADD COLUMN IF NOT EXISTS bank_name VARCHAR(100) NOT NULL DEFAULT '-';
    `);
    console.log('✅ Column bank_name added successfully', res);
  } catch (err) {
    console.error('❌ Error adding column:', err);
  } finally {
    process.exit();
  }
}

alterTable();
