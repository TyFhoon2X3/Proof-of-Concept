const pool = require("../db");

const getAllScholarships = async (req, res) => {
  try {
    const includeDeleted = req.query.includeDeleted === 'true' || req.query.includeDeleted === '1';

    let query = `
      SELECT 
        app.*,
        st.name AS scholarship_type_name
      FROM scholarship_applications app
      JOIN scholarship_types st ON app.scholarship_type_id = st.id
    `;

    if (!includeDeleted) {
      query += ` WHERE app.deleted_at IS NULL `;
    }

    query += ` ORDER BY app.created_at DESC;`;

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching applications:", err.message);
    res.status(500).send("Server Error");
  }
};

const getScholarshipById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "SELECT * FROM scholarship_applications WHERE id = $1",
      [id],
    );
    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Scholarship application not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};
const createScholarshipApplication = async (req, res) => {
  // 1. รับค่า Field ทั้งหมดจาก req.body
  const {
    student_id,
    full_name,
    faculty_major,
    year_level,
    gpax,
    email,
    scholarship_type_id,
    requested_amount,
    bank_name,
    bank_account_number,
    reason,
    pdpa_consent,

  } = req.body;

  try {
    // 2. ตรวจสอบข้อมูลที่จำเป็น (Validation)
    if (
      !student_id ||
      !full_name ||
      !faculty_major ||
      !year_level ||
      !gpax ||
      !email ||
      !scholarship_type_id ||
      !requested_amount ||
      !bank_name ||
      !bank_account_number ||
      !reason
    ) {
      return res
        .status(400)
        .json({ message: "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วนทุกช่อง" });
    }


    // ตรวจสอบการยินยอม PDPA (เงื่อนไข CHECK ใน DB บังคับเป็น TRUE)
    if (pdpa_consent !== true && pdpa_consent !== "true") {
      return res
        .status(400)
        .json({ message: "คุณต้องยินยอมเงื่อนไข PDPA ก่อนยื่นคำขอทุน" });
    }

    // 3. บันทึกข้อมูลลงตาราง scholarship_applications
    const query = `
      INSERT INTO scholarship_applications (
        student_id,
        full_name,
        faculty_major,
        year_level,
        gpax,
        email,
        scholarship_type_id,
        requested_amount,
        bank_name,
        bank_account_number,
        reason,
        pdpa_consent
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *;
    `;


    const values = [
      student_id,
      full_name,
      faculty_major,
      Number(year_level),
      Number(gpax),
      email,
      Number(scholarship_type_id),
      Number(requested_amount),
      bank_name,
      bank_account_number,
      reason,
      true, // pdpa_consent
    ];


    const result = await pool.query(query, values);

    // 4. ส่ง Response กลับไปให้หน้าบ้าน
    res.status(201).json({
      message: "ยื่นคำขอทุนการศึกษาเรียบร้อยแล้ว",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error creating scholarship application:", err.message);
    res.status(500).send("Server Error");
  }
};
const deleteScholarshipApplication = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "UPDATE scholarship_applications SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING *",
      [id],
    );
    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Scholarship application not found or already deleted" });
    }
    res.json({
      message: "Scholarship application deleted successfully",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error deleting scholarship application:", err.message);
    res.status(500).send("Server Error");
  }
};

const restoreScholarshipApplication = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "UPDATE scholarship_applications SET deleted_at = NULL WHERE id = $1 AND deleted_at IS NOT NULL RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Scholarship application not found or not deleted' });
    }

    res.json({
      message: 'กู้คืนคำขอทุนสำเร็จ',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('❌ Error restoring scholarship application:', err.message);
    res.status(500).send('Server Error');
  }
};

const updateScholarshipApplication = async (req, res) => {
  const { id } = req.params;
  const {
    student_id,
    full_name,
    faculty_major,
    year_level,
    gpax,
    email,
    scholarship_type_id,
    requested_amount,
    bank_name,
    bank_account_number,
    reason,
  } = req.body;


  try {
    const query = `
      UPDATE scholarship_applications 
      SET 
        student_id = $1,
        full_name = $2,
        faculty_major = $3,
        year_level = $4,
        gpax = $5,
        email = $6,
        scholarship_type_id = $7,
        requested_amount = $8,
        bank_name = $9,
        bank_account_number = $10,
        reason = $11,
        updated_at = NOW()
      WHERE id = $12 AND deleted_at IS NULL
      RETURNING *;
    `;


    const values = [
      student_id,
      full_name,
      faculty_major,
      Number(year_level),
      Number(gpax),
      email,
      Number(scholarship_type_id),
      Number(requested_amount),
      bank_name,
      bank_account_number,
      reason,
      id
    ];


    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Scholarship application not found or deleted" });
    }
    
    res.json({
      message: "อัปเดตข้อมูลคำขอทุนเรียบร้อยแล้ว",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error updating scholarship application:", err.message);
    res.status(500).send("Server Error");
  }
};

const updateScholarshipStatus = async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  try {
    const query = `
      UPDATE scholarship_applications 
      SET 
        status = $1,
        remarks = $2,
        reviewed_at = NOW(),
        updated_at = NOW()
      WHERE id = $3 AND deleted_at IS NULL
      RETURNING *;
    `;

    const values = [status, note, id];


    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Scholarship application not found or deleted" });
    }
    
    res.json({
      message: "อัปเดตสถานะคำขอทุนเรียบร้อยแล้ว",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Error updating scholarship status:", err.message);
    res.status(500).send("Server Error");
  }
};


module.exports = {
  getAllScholarships,
  getScholarshipById,
  createScholarshipApplication,
  deleteScholarshipApplication,
  restoreScholarshipApplication,
  updateScholarshipApplication,
  updateScholarshipStatus,
};
