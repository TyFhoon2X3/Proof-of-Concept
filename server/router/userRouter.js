const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, createUser,updateUser,loginUser } = require('../controller/userController');
const onlyAdminMiddleware = require("../Middleware/onlyadminMiddleware");

// Get all users
router.get('/', onlyAdminMiddleware, getAllUsers);

// Get user by ID
router.get('/:id', onlyAdminMiddleware, getUserById);

// Create a new user
router.post('/register', onlyAdminMiddleware, createUser);

router.put('/:id', onlyAdminMiddleware, updateUser);

router.post('/login', loginUser);

module.exports = router;