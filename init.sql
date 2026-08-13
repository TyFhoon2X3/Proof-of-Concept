-- ============================================================
-- สคริปต์ฐานข้อมูลระบบจัดการทุนการศึกษา (Scholarship Management)
-- ไฟล์: init.sql (ใช้สำหรับ PostgreSQL / Docker Initialization)
-- ============================================================

-- 0. เปิดใช้งาน Extension pgcrypto (สำหรับแฮชรหัสผ่าน หรือสร้าง UUID ถ้าจำเป็น)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ============================================================
-- 1. สร้าง Function สำหรับ Auto-update คอลัมน์ updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================
-- 2. สร้างตารางผู้ใช้งาน / เจ้าหน้าที่ (users)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Trigger อัปเดตเวลาอัตโนมัติเมื่อมีการ UPDATE ใน users
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ============================================================
-- 3. สร้างตารางประเภททุนการศึกษา (scholarship_types)
-- ============================================================
CREATE TABLE IF NOT EXISTS scholarship_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 4. สร้างตารางคำขอทุนการศึกษา (scholarship_applications)
-- ============================================================
CREATE TABLE IF NOT EXISTS scholarship_applications (
    id BIGSERIAL PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    faculty_major VARCHAR(150) NOT NULL,
    year_level INT NOT NULL CHECK (year_level BETWEEN 1 AND 8),
    gpax NUMERIC(3, 2) NOT NULL CHECK (gpax >= 0.00 AND gpax <= 4.00),
    email VARCHAR(100) NOT NULL,
    scholarship_type_id INT NOT NULL REFERENCES scholarship_types(id) ON DELETE RESTRICT,
    requested_amount NUMERIC(12, 2) NOT NULL CHECK (requested_amount > 0),
    bank_name VARCHAR(100) NOT NULL DEFAULT '-',
    bank_account_number VARCHAR(30) NOT NULL,
    reason TEXT NOT NULL,
    pdpa_consent BOOLEAN NOT NULL DEFAULT TRUE CHECK (pdpa_consent = TRUE),
    pdpa_consent_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    remarks TEXT,
    reviewed_by INT REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ -- รองรับ Soft Delete
);

-- Trigger อัปเดตเวลาอัตโนมัติเมื่อมีการ UPDATE ใน scholarship_applications
DROP TRIGGER IF EXISTS trg_applications_updated_at ON scholarship_applications;
CREATE TRIGGER trg_applications_updated_at
BEFORE UPDATE ON scholarship_applications
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ============================================================
-- 5. สร้าง Indexes เพิ่ม Performance (Soft Delete, Search, Filter)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_applications_deleted_at ON scholarship_applications(deleted_at);
CREATE INDEX IF NOT EXISTS idx_applications_student_id ON scholarship_applications(student_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON scholarship_applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_type_id ON scholarship_applications(scholarship_type_id);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON scholarship_applications(created_at DESC);


-- ============================================================
-- 6. Seed Data (ข้อมูลเริ่มต้นสำหรับทดสอบ)
-- ============================================================

-- 6.1 เพิ่มเจ้าหน้าที่สำหรับทดสอบ Login (Username: admin / Password: password123)
INSERT INTO users (username, email, password_hash, full_name, role)
VALUES (
    'admin',
    'admin@example.com',
    '$2b$10$dJJtJ8eReFJdtJ6O39mKKuR2CB30yXPWz6jF497uKvi..8U4.PiZm', -- Hash ของ 'password123'
    'Administrator',
    'ADMIN'
)
ON CONFLICT (username) DO NOTHING;


-- 6.2 เพิ่มตัวเลือกประเภททุนตามข้อกำหนด 3.3
INSERT INTO scholarship_types (id, name, description) VALUES
(1, 'ทุนขาดแคลนทุนทรัพย์', 'สำหรับนักศึกษาที่ครอบครัวมีรายได้น้อยขาดแคลนทุนทรัพย์'),
(2, 'ทุนส่งเสริมการศึกษา (เรียนดี)', 'สำหรับนักศึกษาที่มีผลการเรียนโดดเด่น GPAX 3.50 ขึ้นไป'),
(3, 'ทุนทำงานพิเศษ (นักศึกษาช่วยงาน)', 'ทุนช่วยเหลือผ่านการปฏิบัติงานตอบแทนในมหาวิทยาลัย'),
(4, 'ทุนฉุกเฉิน/ช่วยเหลือกรณีพิเศษ', 'สำหรับนักศึกษาที่ประสบภัยพิบัติ หรือเหตุฉุกเฉินทางการเงิน'),
(5, 'ทุนกิจกรรมนักศึกษา', 'สำหรับนักศึกษาที่มีผลงานกิจกรรมสร้างชื่อเสียงให้มหาวิทยาลัย')
ON CONFLICT (id) DO NOTHING;

-- ปรับ Sequence ของประเภททุนให้ตรงกับจำนวนข้อมูลที่ insert
SELECT setval('scholarship_types_id_seq', (SELECT MAX(id) FROM scholarship_types));


-- 6.3 เพิ่มข้อมูลตัวอย่างคำขอทุน (30 รายการ เพื่อทดสอบ Pagination หน้าละ 10 และ Dashboard)
INSERT INTO scholarship_applications 
(student_id, full_name, faculty_major, year_level, gpax, email, scholarship_type_id, requested_amount, bank_name, bank_account_number, reason, pdpa_consent, status, remarks, reviewed_by, reviewed_at) 
VALUES
('65010001', 'นายสมชาย สายเรียน', 'วิศวกรรมศาสตร์/คอมพิวเตอร์', 3, 3.25, 'somchai.s@student.ac.th', 1, 15000.00, 'กสิกรไทย', '123-4-56789-0', 'ครอบครัวประสบปัญหาการเงิน', TRUE, 'PENDING', NULL, NULL, NULL),
('65010002', 'นางสาวสมหญิง ยิ่งเรียน', 'วิทยาศาสตร์/เคมี', 2, 3.85, 'somying.y@student.ac.th', 2, 10000.00, 'ไทยพาณิชย์', '987-6-54321-0', 'ผลการเรียนดีเด่น', TRUE, 'APPROVED', 'เอกสารแนบถูกต้องตามหลักเกณฑ์', 1, CURRENT_TIMESTAMP),
('66010003', 'นายรักดี มีสุข', 'บริหารธุรกิจ/การตลาด', 1, 2.75, 'rakdee.m@student.ac.th', 3, 8000.00, 'กรุงไทย', '456-7-89012-3', 'ต้องการหารายได้พิเศษระหว่างเรียน', TRUE, 'PENDING', NULL, NULL, NULL),
('64010004', 'นางสาวใจดี มีเมตตา', 'พยาบาลศาสตร์', 4, 3.10, 'jaidee.m@student.ac.th', 4, 20000.00, 'กรุงเทพ', '321-0-98765-4', 'บ้านประสบอุทกภัยฉุกเฉิน', TRUE, 'APPROVED', 'อนุมัติกรณีฉุกเฉินเร่งด่วน', 1, CURRENT_TIMESTAMP),
('65010005', 'นางสาวกัญญาณัฐ กิจสวัสดิ์', 'คณะบริหารธุรกิจ', 2, 3.42, 'kanjana.g@student.ac.th', 2, 12000.00, 'กสิกรไทย', '111-2-34567-8', 'ต้องการช่วยเหลือค่าเล่าเรียนและค่าอุปกรณ์', TRUE, 'PENDING', NULL, NULL, NULL),
('65010006', 'นายณัฐพงษ์ มาลัย', 'วิศวกรรมคอมพิวเตอร์', 3, 3.68, 'nattapong.m@student.ac.th', 2, 18000.00, 'ไทยพาณิชย์', '222-3-45678-9', 'มีผลการเรียนดีและต้องการชดเชยค่าเทอม', TRUE, 'APPROVED', 'ผ่านเกณฑ์ GPAX', 1, CURRENT_TIMESTAMP),
('65010007', 'นางสาวชาลินี พูลสวัสดิ์', 'ศิลปศาสตร์', 1, 3.04, 'chalinee.p@student.ac.th', 1, 9000.00, 'กรุงไทย', '333-4-56789-0', 'ครอบครัวมีรายได้จำกัด', TRUE, 'PENDING', NULL, NULL, NULL),
('65010008', 'นายพีระพงษ์ รอดภัย', 'เภสัชศาสตร์', 4, 2.96, 'peerapong.r@student.ac.th', 4, 25000.00, 'กรุงเทพ', '444-5-67890-1', 'บ้านเกิดน้ำท่วมและต้องการช่วยเหลือ', TRUE, 'REJECTED', 'เอกสารไม่ครบถ้วน', 1, CURRENT_TIMESTAMP),
('65010009', 'นางสาวมณีรัตน์ ใจดี', 'วิทยาศาสตร์', 2, 3.51, 'manee.r@student.ac.th', 2, 14000.00, 'ออมสิน', '555-6-78901-2', 'มีผลการเรียนดีและขาดแคลนทุนทรัพย์', TRUE, 'APPROVED', 'อนุมัติแล้วตามเกณฑ์', 1, CURRENT_TIMESTAMP),
('65010010', 'นายวรพงษ์ ทองมี', 'นิติศาสตร์', 3, 3.11, 'vorapong.t@student.ac.th', 1, 16000.00, 'ทหารไทยธนชาต', '666-7-89012-3', 'ครอบครัวต้องดูแลผู้ป่วย', TRUE, 'PENDING', NULL, NULL, NULL),
('65010011', 'นางสาวอารีรัตน์ ชูชาติ', 'ทันตแพทยศาสตร์', 5, 3.78, 'areerat.c@student.ac.th', 2, 22000.00, 'กสิกรไทย', '777-8-90123-4', 'มีผลการเรียนดีและต้องการสนับสนุนค่าใช้จ่าย', TRUE, 'APPROVED', 'ผ่านการพิจารณา', 1, CURRENT_TIMESTAMP),
('65010012', 'นายธีรภัทร รัตนกุล', 'วิศวกรรมศาสตร์', 2, 2.80, 'teerapat.r@student.ac.th', 3, 11000.00, 'ไทยพาณิชย์', '888-9-01234-5', 'ต้องการทำงานพิเศษเพื่อหารายได้', TRUE, 'PENDING', NULL, NULL, NULL),
('65010013', 'นางสาวสุพิชชา นิลวรรณ', 'รัฐศาสตร์', 1, 3.25, 'supitcha.n@student.ac.th', 1, 13000.00, 'กรุงศรี', '999-0-12345-6', 'ครอบครัวมีความเดือดร้อนทางการเงิน', TRUE, 'PENDING', NULL, NULL, NULL),
('65010014', 'นายศุภกร ใจเย็น', 'เทคโนโลยีสารสนเทศ', 4, 3.66, 'supakorn.j@student.ac.th', 2, 17000.00, 'กสิกรไทย', '101-1-23456-7', 'ผู้ปกครองมีภาระค่าใช้จ่ายสูง', TRUE, 'APPROVED', 'อนุมัติระดับดี', 1, CURRENT_TIMESTAMP),
('65010015', 'นางสาวพรรณิภา ศรีสวัสดิ์', 'การแพทย์แผนไทย', 3, 3.39, 'pannipa.s@student.ac.th', 5, 9500.00, 'ไทยพาณิชย์', '202-2-34567-8', 'เข้าร่วมกิจกรรมสร้างชื่อเสียงและขาดทุนทรัพย์', TRUE, 'PENDING', NULL, NULL, NULL),
('65010016', 'นายภาคิน ชูพินิจ', 'วิทยาการคอมพิวเตอร์', 2, 2.94, 'pakin.c@student.ac.th', 4, 21000.00, 'กรุงไทย', '303-3-45678-9', 'ประสบเหตุฉุกเฉินทางครอบครัว', TRUE, 'REJECTED', 'ต้องการเอกสารเพิ่มเติม', 1, CURRENT_TIMESTAMP),
('65010017', 'นางสาวกานต์พิชชา หงส์สวัสดิ์', 'คณะศิลปกรรมศาสตร์', 1, 3.48, 'kanpitcha.h@student.ac.th', 2, 12500.00, 'กรุงเทพ', '404-4-56789-0', 'มีผลการเรียนดีและมีความจำเป็นด้านค่าเล่าเรียน', TRUE, 'APPROVED', 'ผ่านเกณฑ์ดี', 1, CURRENT_TIMESTAMP),
('65010018', 'นายธีรวุฒิ รามสูร', 'วิศวกรรมเคมี', 3, 3.18, 'teeravut.r@student.ac.th', 1, 14500.00, 'ออมสิน', '505-5-67890-1', 'ครอบครัวมีความเดือดร้อนด้านค่าครองชีพ', TRUE, 'PENDING', NULL, NULL, NULL),
('65010019', 'นางสาวบุณฑริกา สุขสวัสดิ์', 'วิทยาศาสตร์การกีฬา', 2, 3.60, 'boondriga.s@student.ac.th', 2, 15500.00, 'กสิกรไทย', '606-6-78901-2', 'มีผลงานดีและขาดแคลนทุนการศึกษา', TRUE, 'APPROVED', 'รับรองแล้ว', 1, CURRENT_TIMESTAMP),
('65010020', 'นายจิรพงษ์ แสงทอง', 'สถาปัตยกรรมศาสตร์', 3, 3.33, 'jirapong.s@student.ac.th', 1, 13500.00, 'กรุงศรี', '707-7-89012-3', 'ครอบครัวมีรายได้น้อยและมีภาระหนี้สิน', TRUE, 'PENDING', NULL, NULL, NULL),
('65010021', 'นางสาวอภิสรา พรมมา', 'วิศวกรรมไฟฟ้า', 4, 3.72, 'aphisara.p@student.ac.th', 2, 19000.00, 'ไทยพาณิชย์', '808-8-90123-4', 'ผลการเรียนดีเด่นและต้องการสนับสนุนค่าวิจัย', TRUE, 'APPROVED', 'ผ่านเกณฑ์ GPAX สูง', 1, CURRENT_TIMESTAMP),
('65010022', 'นายกฤษณ์ วงศ์สุวรรณ', 'แพทยศาสตร์', 3, 3.15, 'krit.w@student.ac.th', 4, 30000.00, 'กสิกรไทย', '909-9-01234-5', 'บิดาเสียชีวิตกะทันหันและมีภาระครอบครัว', TRUE, 'APPROVED', 'อนุมัติกรณีพิเศษ', 1, CURRENT_TIMESTAMP),
('65010023', 'นางสาวณัฏฐณิชา คำแก้ว', 'อักษรศาสตร์', 2, 2.88, 'natthanicha.k@student.ac.th', 3, 7500.00, 'ออมสิน', '010-1-12345-6', 'ต้องการทำงานพิเศษช่วยค่าใช้จ่าย', TRUE, 'PENDING', NULL, NULL, NULL),
('65010024', 'นายปฏิภาณ รุ่งเรือง', 'นิเทศศาสตร์', 1, 3.55, 'patiphan.r@student.ac.th', 2, 11500.00, 'กรุงไทย', '020-2-23456-7', 'มีผลการเรียนดีและขาดแคลนค่าเล่าเรียน', TRUE, 'PENDING', NULL, NULL, NULL),
('65010025', 'นางสาวกัลยารัตน์ สุขประเสริฐ', 'เศรษฐศาสตร์', 3, 3.45, 'kanyarat.s@student.ac.th', 1, 14000.00, 'กสิกรไทย', '030-3-34567-8', 'ผู้ปกครองตกงานกะทันหัน', TRUE, 'PENDING', NULL, NULL, NULL),
('65010026', 'นายสิทธิชัย บุญประเสริฐ', 'วิทยาศาสตร์สิ่งแวดล้อม', 4, 2.91, 'sittichai.b@student.ac.th', 4, 16500.00, 'กรุงเทพ', '040-4-45678-9', 'ประสบอุบัติเหตุและต้องการความช่วยเหลือ', TRUE, 'REJECTED', 'เอกสารรับรองไม่ครบ', 1, CURRENT_TIMESTAMP),
('65010027', 'นางสาวพิชชาภา ศรีนวล', 'ดนตรีและการแสดง', 2, 3.62, 'pitchapa.s@student.ac.th', 5, 8500.00, 'กรุงศรี', '050-5-56789-0', 'เป็นตัวแทนนักศึกษาแข่งขันระดับประเทศ', TRUE, 'APPROVED', 'มีผลงานโดดเด่นระดับชาติ', 1, CURRENT_TIMESTAMP),
('65010028', 'นายธนวัฒน์ ชัยประสิทธิ์', 'วิศวกรรมโยธา', 3, 3.08, 'thanawat.c@student.ac.th', 1, 17500.00, 'ทหารไทยธนชาต', '060-6-67890-1', 'ครอบครัวขาดแคลนและมีน้องต้องดูแล', TRUE, 'PENDING', NULL, NULL, NULL),
('65010029', 'นางสาวชุติมา แก้วใส', 'เภสัชศาสตร์', 5, 3.80, 'chutima.k@student.ac.th', 2, 20000.00, 'ไทยพาณิชย์', '070-7-78901-2', 'มีผลการเรียนระดับเกียรตินิยมและขาดทุน', TRUE, 'APPROVED', 'ผ่านเกณฑ์ทุกด้าน', 1, CURRENT_TIMESTAMP),
('65010030', 'นายสรวิศ มีสุข', 'วิทยาการข้อมูล', 2, 3.44, 'sorawit.m@student.ac.th', 3, 9000.00, 'กสิกรไทย', '080-8-89012-3', 'ต้องการทำงานช่วยกิจการมหาวิทยาลัย', TRUE, 'PENDING', NULL, NULL, NULL);
