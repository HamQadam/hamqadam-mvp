const express = require('express');
const router = express.Router();
const communicationController = require('../controllers/communicationController');

/**
 * # Send
 * 1.Notify
 * 2.Report
 * 3.Question
 * 4.Comment
 * 5.Delete
 *
 * # Receive
 * 1.List my messages
 * 2.Read Message
 * 3.
 *
 * **/

// ==========================
// Send Messages
// ==========================
router.post('/api/communication', communicationController.sendMessage);
router.delete('/api/communication/:id', communicationController.removeMessage);

// ==========================
// Receive Messages
// ==========================
router.get('/api/communications/list', communicationController.listMyMessages);
router.put('/api/communications/read/:id', communicationController.readMessage);


module.exports = router;
