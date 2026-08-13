const pool = require("../db");

const getScholarshipTypes = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM scholarship_types ORDER BY id ASC");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching scholarship types:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const createScholarshipType = async (req, res) => {
  try {
    const { name, description } = req.body || {};
    const cleanedName = String(name || '').trim();
    const cleanedDescription = String(description || '').trim();

    if (!cleanedName) {
      return res.status(400).json({ message: 'กรุณากรอกชื่อประเภททุน' });
    }

    const result = await pool.query(
      `INSERT INTO scholarship_types (name, description)
       VALUES ($1, $2)
       RETURNING *`,
      [cleanedName, cleanedDescription]
    );

    res.status(201).json({
      message: 'เพิ่มประเภททุนสำเร็จ',
      scholarshipType: result.rows[0],
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'มีประเภททุนนี้อยู่ในระบบแล้ว' });
    }

    console.error('Error creating scholarship type:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getScholarshipTypes,
  createScholarshipType,
};