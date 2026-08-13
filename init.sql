-- 1. สร้างตาราง tasks (ถ้ายังไม่มี)
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'todo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. เติมข้อมูลทดสอบ (Seed Data)
INSERT INTO tasks (title, description, status) VALUES
('วางโครงสร้างโปรเจกต์', 'สร้าง Docker Compose และไฟล์ .env', 'done'),
('ออกแบบตาราง Database', 'สร้างตาราง tasks และไฟล์ init.sql', 'in_progress'),
('เขียน Express API (CRUD)', 'ทำระบบ ดึง/เพิ่ม/อัปเดต/ลบ ข้อมูล tasks', 'todo'),
('เชื่อมต่อ React กับ API', 'ยิง axios ดึงการ์ดงานมาแสดงบนหน้าเว็บ', 'todo');