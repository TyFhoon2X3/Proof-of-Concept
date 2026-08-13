# 🎓 ระบบจัดการทุนการศึกษา (Scholarship Management System)

ระบบจัดการทุนการศึกษารันผ่าน **Docker & Docker Compose** (PERN Stack)

---

## ⚙️ การตั้งค่าก่อนเริ่มใช้งาน (Prerequisites)

> ⚠️ **คำเตือนก่อนเริ่มรันระบบ:**
> หากมีไฟล์ตัวอย่างการตั้งค่าอย่าง `.env.example` ให้แก้ไข้ได้ตามความต้องการ หรือ ลบ`.example` ก็ได้ครับ 

---

## 🔑 ข้อมูลเข้าสู่ระบบ Admin

| รายการ | ค่า |
|---|---|
| **URL** | http://localhost:5173/ |
| **Username** | `admin` |
| **Password** | `password123` |

---

## 🚀 คำสั่งใช้งานระบบ (Commands)

### 1. สั่งรันระบบทั้งหมด
```bash
docker compose up -d --build