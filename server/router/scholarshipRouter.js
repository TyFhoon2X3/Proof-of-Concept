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

// Get all scholarships
router.get("/", getAllScholarships);
router.get("/:id", getScholarshipById);
// Create a new scholarship application
router.post("/", createScholarshipApplication);                 

// Update scholarship application
router.put("/:id", updateScholarshipApplication);

// Update scholarship status
router.put("/:id/status", updateScholarshipStatus);
router.patch("/:id/restore", restoreScholarshipApplication);
router.delete("/:id", deleteScholarshipApplication);
module.exports = router;
