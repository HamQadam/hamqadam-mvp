// backend/routes/index.js
// این فایل مسئول جمع‌آوری و اکسپورت کردن تمام روت‌های برنامه است.
const express = require('express');
const router = express.Router();

// وارد کردن فایل‌های روت مختلف
const authRoutes = require('./auth.routes');
const mainDataRoutes = require('./mainData.routes');
const publicRoutes = require('./public.routes');
const taskRoutes = require('./task.routes');
const teamRoutes = require('./team.routes');
const joinRoutes = require('./join.routes');
const contentRoutes = require('./content.routes');
const settingsRoutes = require('./settings.routes');

const userController = require('../controllers/user.controller');
const requestController = require('../controllers/request.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');

// Add new routes
router.get('/dashboard', authenticateToken, userController.getDashboardData);
router.post('/project-requests', requestController.submitNewProjectRequest); // Public
router.post('/project-requests/:requestId/approve', authenticateToken, isAdmin, requestController.approveProjectRequest);

// استفاده از روت‌ها با پیشوندهای مناسب
router.use('/', authRoutes);
router.use('/', mainDataRoutes);
router.use('/', publicRoutes);
router.use('/tasks', taskRoutes);
router.use('/team-members', teamRoutes);
router.use('/join-requests', joinRoutes);
router.use('/content', contentRoutes);
router.use('/settings', settingsRoutes);

module.exports = router;