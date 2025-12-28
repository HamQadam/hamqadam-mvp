// backend/routes/settings.routes.js
const express = require('express');
const router = express.Router();

const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');
const settingsController = require('../controllers/settings.controller');
router.put('/active-phase', authenticateToken, isAdmin, settingsController.updateActivePhase);
module.exports = router;