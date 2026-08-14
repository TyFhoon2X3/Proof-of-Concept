const jwt = require("jsonwebtoken");

const onlyAdminMiddleware = (req, res, next) => {
  try {
    // ดึง token จาก Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "❌ No token provided" });
    }

    const token = authHeader.slice(7); 

    // ตรวจสอบ token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "default_jwt_secret_key"
    );

   
    if (decoded.role !== "ADMIN") {
      return res.status(403).json({ 
        message: "❌ Access Denied: Admin only" 
      });
    }

  
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "❌ Token expired" });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "❌ Invalid token" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = onlyAdminMiddleware;
