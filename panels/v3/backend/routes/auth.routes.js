// backend/routes/auth.routes.js

const authController = require('../controllers/auth.controller');
const express = require('express');
const router = express.Router();
const contentController = require('../controllers/content.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');

router.post('/login', authController.login);
module.exports = router;