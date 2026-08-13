const pool = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users");
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

const createUser = async (req, res) => {
  const { username, email, password_hash, full_name, role } = req.body;

  try {
    const userExists = await pool.query(
      "SELECT * FROM users WHERE username = $1 OR email = $2",
      [username, email],
    );

    if (userExists.rows.length > 0) {
      return res
        .status(400)
        .json({ message: "Username or email already exists" });
    }

    const passwordHash = await bcrypt.hash(password_hash, 10);

    const userRole = role || "ADMIN";

    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, full_name, role) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, username, email, full_name, role, created_at, updated_at`,
      [username, email, passwordHash, full_name, userRole],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error creating user:", err.message);
    res.status(500).send("Server Error");
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  const { username, email, password_hash, full_name, role } = req.body;

  try {
    const userExists = await pool.query("SELECT * FROM users WHERE id = $1", [
      id,
    ]);
    if (userExists.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const passwordHash = password_hash
      ? await bcrypt.hash(password_hash, 10)
      : undefined;

    const result = await pool.query(
      `UPDATE users 
       SET username = COALESCE($1, username), 
           email = COALESCE($2, email), 
           password_hash = COALESCE($3, password_hash), 
           full_name = COALESCE($4, full_name), 
           role = COALESCE($5, role), 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $6 
       RETURNING id, username, email, full_name, role, created_at, updated_at`,
      [username, email, passwordHash, full_name, role, id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error updating user:", err.message);
    res.status(500).send("Server Error");
  }
};

const loginUser = async (req, res) => {
  const { username, password_hash } = req.body;

  try {
    const userResult = await pool.query(
      "SELECT * FROM users WHERE username = $1",
      [username],
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const user = userResult.rows[0];

    const isMatch = await bcrypt.compare(password_hash, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const payload = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || "default_jwt_secret_key", // ดึงจาก .env
      { expiresIn: "1d" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("❌ Error logging in:", err.message);
    res.status(500).send("Server Error");
  }
};
module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  loginUser,
};
