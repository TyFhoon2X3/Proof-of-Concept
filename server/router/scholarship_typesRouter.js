const express = require('express');
const router = express.Router();
const {
  getScholarshipTypes,
  createScholarshipType,
} = require('../controller/scholarship_typesController');
const onlyAdminMiddleware = require('../Middleware/onlyadminMiddleware');

// Get all scholarship types
router.get('/', getScholarshipTypes);

// Create a new scholarship type (Admin only)
router.post('/', onlyAdminMiddleware, createScholarshipType);

module.exports = router;