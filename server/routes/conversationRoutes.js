
const express = require("express");
const router = express.Router();

const {
  createConversation,
  getConversations,
  getConversationById,
  updateResponseMode,
  updateConversationPin,
  renameConversation,
  updateConversationArchive,
  deleteConversation,
} = require("../controllers/conversationController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

// Create & fetch conversations
router.post("/", createConversation);
router.get("/", getConversations);

// Conversation management
router.put("/:id/pin", updateConversationPin);
router.put("/:id/rename", renameConversation);
router.put("/:id/archive", updateConversationArchive);

// Existing response mode feature
router.put("/:id/response-mode", updateResponseMode);

// Fetch & delete individual conversations
router.get("/:id", getConversationById);
router.delete("/:id", deleteConversation);

module.exports = router;
