// backend/routes/mainData.routes.js
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth.middleware');
const mainDataController = require('../controllers/mainData.controller');
router.get('/data', authenticateToken, mainDataController.getAppData);
module.exports = router;