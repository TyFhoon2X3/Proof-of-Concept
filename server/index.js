const express = require("express");
const cors = require("cors");
const pool = require("./db");
const userRouter = require("./router/userRouter");
const scholarshipRouter = require("./router/scholarshipRouter");
const scholarshipTypesRouter = require("./router/scholarship_typesRouter");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", userRouter);
app.use("/api/scholarship-types", scholarshipTypesRouter);

// ⚡ แก้ไขจุดนี้: เปลี่ยนจาก /api/scholarships ให้ตรงกับที่หน้าบ้านเรียก
app.use("/api/scholarship-applications", scholarshipRouter);

// (Optional) เปิดรับชื่อ /api/scholarships สำรองไว้ด้วยกันเหนียว
app.use("/api/scholarships", scholarshipRouter);

app.listen(PORT, () => {
  console.log(`🚀 Server กำลังรันที่พอร์ต ${PORT}`);
});