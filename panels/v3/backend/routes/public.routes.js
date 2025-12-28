// backend/routes/public.routes.js
const express = require('express');
const router = express.Router();

const publicController = require('../controllers/public.controller');
router.get('/public-data', publicController.getPublicData);
module.exports = router;