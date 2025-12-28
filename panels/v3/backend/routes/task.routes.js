// backend/routes/task.routes.js (قبلا ارائه شده)
const express = require('express');
const router = express.Router();

const taskController = require('../controllers/task.controller'); // فرض بر اینکه این فایل وجود دارد
// router.post('/', authenticateToken, taskController.createTask);
// router.put('/:id', authenticateToken, taskController.updateTask);
// router.put('/:id/status', authenticateToken, taskController.updateTaskStatus);
module.exports = router;