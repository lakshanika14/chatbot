const express = require('express');
const router = express.Router();
const { processChatMessage } = require('../controllers/chatbotController');
const { protect } = require('../middleware/auth');

// All chatbot routes require authentication
router.use(protect);

// Main chatbot endpoint
router.post('/message', processChatMessage);

module.exports = router;