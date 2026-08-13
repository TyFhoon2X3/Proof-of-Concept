# 🎓 ระบบจัดการทุนการศึกษา (Scholarship Management System)

ระบบจัดการทุนการศึกษารันผ่าน **Docker & Docker Compose** (PERN Stack)

---

## 🔑 ข้อมูลเข้าสู่ระบบ Admin

| รายการ | ค่า |
|---|---|
| **URL** | http://localhost:5173/|
| **Username** | `admin` |
| **Password** | `password123` |

---

## 🚀 คำสั่งใช้งานระบบ (Commands)

### 1. สั่งรันระบบทั้งหมด
```bash
docker compose up -d --build
```

### 2. ปิดระบบทั้งหมด
```bash
docker compose down
```

### 3. รีเซ็ตฐานข้อมูล (ลบข้อมูลทั้งหมดและสร้างใหม่)
```bash
docker compose down -v
docker compose up -d --build
```

### 4. ดู Log การทำงาน
```bash
# ดู Log รวมทั้งหมด
docker compose logs -f

# ดู Log เฉพาะ Server (Backend)
docker compose logs -f server

# ดู Log เฉพาะ Client (Frontend)
docker compose logs -f client
```

### 5. รีสตาร์ทบริการ
```bash
# รีสตาร์ททั้งหมด
docker compose restart

# รีสตาร์ทเฉพาะ Backend
docker compose restart server
```

---

## 🏗️ โครงสร้างระบบ (Tech Stack)

| ส่วน | เทคโนโลยี |
|---|---|
| **Frontend** | React + Vite |
| **Backend** | Node.js + Express |
| **Database** | PostgreSQL |
| **Container** | Docker & Docker Compose |

---

## 🌐 Port ที่ใช้งาน

| บริการ | Port |
|---|---|
| Frontend (Client) | `5173` |
| Backend (Server) | `5000` |
| Database (PostgreSQL) | `5432` |

---

## 📋 ฟีเจอร์หลัก

### ฝั่งนักศึกษา
- ยื่นคำขอทุนการศึกษา
- ตรวจสอบสถานะคำขอ

### ฝั่งเจ้าหน้าที่ (Admin)
- แดชบอร์ดสรุปสถิติพร้อมกราฟ
- จัดการคำขอทุน (เพิ่ม / แก้ไข / ลบ / กู้คืน)
- เปลี่ยนสถานะคำขอ (รอพิจารณา / อนุมัติ / ไม่อนุมัติ)
- จัดการประเภทตุน
