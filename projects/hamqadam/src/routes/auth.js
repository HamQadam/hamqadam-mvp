const express = require('express');
const router = express.Router();
const userController = require('../controllers/authController');

/**
 * 1.Login
 * 2.Profile
 * **/

// ==========================
// Login & Profile
// ==========================
router.post('/api/login', userController.getAllUsers);
router.get('/api/profile/:id', userController.createUser);


module.exports = router;
