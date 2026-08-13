const express = require('express');
const router = express.Router();
const {
  getScholarshipTypes,
  createScholarshipType,
} = require('../controller/scholarship_typesController');

// Get all scholarship types
router.get('/', getScholarshipTypes);

// Create a new scholarship type
router.post('/', createScholarshipType);

module.exports = router;