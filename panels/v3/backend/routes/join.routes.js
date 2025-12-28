// backend/routes/join.routes.js
const express = require('express');
const router = express.Router();

const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');
const joinController = require('../controllers/join.controller');
router.post('/', joinController.submitRequest); // عمومی
router.post('/:id/approve', authenticateToken, isAdmin, joinController.approveRequest);
router.delete('/:id', authenticateToken, isAdmin, joinController.deleteRequest);
module.exports = router;