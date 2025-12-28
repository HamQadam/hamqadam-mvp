// backend/routes/project.routes.js (NEW FILE)
// -----------------------------------------
const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Public route to get all projects for the showcase hub
router.get('/', projectController.getAllActiveProjects);

// Public route to get proposal seed for a single project
router.get('/:projectId/public', projectController.getPublicProjectData);

// Authenticated route to get full dashboard seed for a project a user is a member of
router.get('/:projectId/dashboard', authenticateToken, projectController.getProjectDashboardData);

module.exports = router;