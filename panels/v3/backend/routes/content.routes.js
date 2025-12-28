// backend/routes/content.routes.js (MODIFIED)
// -------------------------------------------
const express = require('express');
const router = express.Router();
const contentController = require('../controllers/content.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');

// Routes are now nested under projects
// e.g., POST /api/projects/hamqadam-v1/sections
router.post('/projects/:projectId/sections', authenticateToken, isAdmin, contentController.createSection);
router.put('/sections/:sectionId', authenticateToken, isAdmin, contentController.updateSection);
// router.delete('/sections/:sectionId', authenticateToken, isAdmin, contentController.deleteSection);

module.exports = router;
