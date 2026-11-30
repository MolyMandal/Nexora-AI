
const express = require("express");
const router = express.Router();

const {
  createMessage,
  getMessages,
  rateMessage,
} = require("../controllers/messageController");

const { protect } = require("../middleware/authMiddleware");

// Protect all message routes
router.use(protect);

// Create a new message
router.post("/", createMessage);

// Get messages for a conversation
router.get("/:conversationId", getMessages);

// Rate an AI response
router.post("/:messageId/feedback", rateMessage);

module.exports = router;
