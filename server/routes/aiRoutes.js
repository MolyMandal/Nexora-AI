
const express = require("express");
const router = express.Router();

const rateLimit = require("express-rate-limit");

const { protect } = require("../middleware/authMiddleware");
const { generateAIResponse } = require("../controllers/aiController");

// Rate limiter for AI chat requests
const aiChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many AI requests. Please wait 15 minutes before trying again.",
  },
});

// Protect all AI routes
router.use(protect);

// Diagnostic middleware
router.post("/chat", aiChatLimiter, (req, res, next) => {
  console.log("========== AI ROUTE HIT ==========");
  console.log("Conversation ID:", req.body.conversationId);
  console.log("Assistant received:", req.body.assistantName);
  console.log("Message received:", req.body.message);
  console.log("=================================");

  next();
}, generateAIResponse);

module.exports = router;
