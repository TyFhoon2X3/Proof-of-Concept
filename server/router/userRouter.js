const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, createUser,updateUser,loginUser } = require('../controller/userController');

// Get all users
router.get('/', getAllUsers);

// Get user by ID
router.get('/:id', getUserById);

// Create a new user
router.post('/', createUser);

router.put('/:id', updateUser);

router.post('/login', loginUser);

module.exports = router;