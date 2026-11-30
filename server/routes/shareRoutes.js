
const express = require("express");
const router = express.Router();

const {
  createShareLink,
  revokeShareLink,
  getSharedConversation,
} = require("../controllers/shareController");

const { protect } = require("../middleware/authMiddleware");

// Public route - no login required to view a shared conversation
router.get("/:token", getSharedConversation);

// Protected routes - only the conversation owner
router.post("/conversation/:id", protect, createShareLink);
router.delete("/conversation/:id", protect, revokeShareLink);

module.exports = router;
