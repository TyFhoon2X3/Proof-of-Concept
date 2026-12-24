# 🎓 ระบบจัดการทุนการศึกษา (Scholarship Management System)

ระบบจัดการทุนการศึกษารันผ่าน **Docker & Docker Compose** 

---

## ⚙️ การตั้งค่าก่อนเริ่มใช้งาน 

> ⚠️ **คำเตือนก่อนเริ่มรันระบบ:**
> หากมีไฟล์ตัวอย่างการตั้งค่าอย่าง `.env.example` ให้แก้ไขค่าตามความต้องการ หรือคัดลอก/เปลี่ยนชื่อเป็น `.env`

---

## 🔑 ข้อมูลเข้าสู่ระบบ Admin

| รายการ | ค่า |
|---|---|
| **URL** | [http://localhost:5173/](http://localhost:5173/) |
| **Username** | `admin` |
| **Password** | `password123` |   

---

## 🌐 พอร์ตและการเข้าถึงบริการต่าง ๆ (Services & Ports)

| บริการ | หน้าที่ | URL / Connection |
|---|---|---|
| **Frontend** | ระบบหน้าบ้าน (React / Vite) | [http://localhost:5173](http://localhost:5173) |
| **Backend API** | ระบบหลังบ้าน (Node.js / Express) | [http://localhost:5000](http://localhost:5000) |
| **PostgreSQL** | ฐานข้อมูล | `localhost:5432` |

---

## 🚀 คำสั่งใช้งานระบบ (Commands)

### 1. สั่งรันระบบทั้งหมด (ครั้งแรก หรือเมื่อมีการแก้ไขโค้ด)
ใช้คำสั่งนี้เพื่อ Build Image ใหม่และสั่งรันระบบแบบ Background (Detached Mode):
```bash
docker compose up -d --build
```

### 2. สั่งรันระบบทั่วไป (เมื่อมี Image อยู่แล้ว)
```bash
docker compose up -d
```

### 3. ตรวจสอบสถานะการทำงานของ Container
```bash
docker compose ps
```

### 4. ดู Logs การทำงานแบบ Real-time
* **ดู Logs ของทุก Service รวมกัน:**
  ```bash
  docker compose logs -f
  ```
* **ดู Logs เฉพาะ Service ที่ต้องการ (เช่น Server หรือ Database):**
  ```bash
  docker compose logs -f server
  docker compose logs -f db
  ```

### 5. สั่งหยุดและการจัดการ Container
* **หยุด Container ชั่วคราว (ข้อมูลและเครือข่ายยังคงอยู่):**
  ```bash
  docker compose stop
  ```
* **เริ่มรัน Container ต่อจากที่หยุดไว้:**
  ```bash
  docker compose start
  ```
* **หยุดและลบ Container ทั้งหมด:**
  ```bash
  docker compose down
  ```
* **หยุด ลบ Container พร้อมลบ Volume (⚠️ ข้อมูลในฐานข้อมูลจะถูกล้างใหม่ทั้งหมด):**
  ```bash
  docker compose down -v
  ```

---
