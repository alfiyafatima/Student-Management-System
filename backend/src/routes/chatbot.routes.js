const express = require('express');
const { chat } = require('../controllers/chatbot.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

// All three roles can use the chatbot — authMiddleware identifies who they are,
// and the controller picks the right tool set based on req.user.role.
router.post('/', authMiddleware, chat);

module.exports = router;