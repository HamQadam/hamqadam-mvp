// backend/routes/team.routes.js
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const teamController = require('../controllers/team.controller');
router.post('/:id/avatar', authenticateToken, upload.single('avatar'), teamController.updateAvatar);
router.put('/:id/confirm', authenticateToken, teamController.confirmMembership);
module.exports = router;