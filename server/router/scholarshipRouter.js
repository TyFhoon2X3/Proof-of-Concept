const express = require("express");
const router = express.Router();
const {
  getAllScholarships,
  getScholarshipById,
  createScholarshipApplication,
  deleteScholarshipApplication,
  restoreScholarshipApplication,
  updateScholarshipApplication,
  updateScholarshipStatus,
} = require("../controller/scholarshipController");
const onlyAdminMiddleware = require("../Middleware/onlyadminMiddleware");

// Get all scholarships
router.get("/", getAllScholarships);
router.get("/:id", getScholarshipById);
// Create a new scholarship application
router.post("/", createScholarshipApplication);                 

// Update scholarship application (Admin only)
router.put("/:id", onlyAdminMiddleware, updateScholarshipApplication);

// Update scholarship status (Admin only)
router.put("/:id/status", onlyAdminMiddleware, updateScholarshipStatus);
// Restore scholarship application (Admin only)
router.patch("/:id/restore", onlyAdminMiddleware, restoreScholarshipApplication);
// Delete scholarship application (Admin only)
router.delete("/:id", onlyAdminMiddleware, deleteScholarshipApplication);
module.exports = router;
