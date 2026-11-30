
const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");

const {
  cache,
  getUserConversationsCacheKey,
  clearUserConversationsCache,
} = require("../utils/cache");

// Helper: validate MongoDB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper: find conversation belonging to logged-in user
const findUserConversation = (id, userId) => {
  return Conversation.findOne({
    _id: id,
    user: userId,
  });
};

// Create a new conversation
const createConversation = async (req, res) => {
  try {
    const conversation = await Conversation.create({
      user: req.user._id,
      title: "New Conversation",
    });

    clearUserConversationsCache(req.user._id.toString());

    return res.status(201).json({
      success: true,
      message: "Conversation created successfully.",
      conversation,
    });
  } catch (error) {
    console.error("Create Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create conversation.",
    });
  }
};

// Get all non-archived conversations
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const cacheKey = getUserConversationsCacheKey(userId);

    const cachedConversations = cache.get(cacheKey);

    if (cachedConversations !== undefined) {
      return res.status(200).json({
        success: true,
        count: cachedConversations.length,
        conversations: cachedConversations,
        cached: true,
      });
    }

    const conversations = await Conversation.find({
      user: req.user._id,
      isArchived: false,
    }).sort({
      isPinned: -1,
      updatedAt: -1,
    });

    cache.set(cacheKey, conversations);

    return res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
      cached: false,
    });
  } catch (error) {
    console.error("Get Conversations Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve conversations.",
    });
  }
};

// Get a single conversation
const getConversationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await findUserConversation(id, req.user._id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("Get Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve conversation.",
    });
  }
};

// Update response mode
const updateResponseMode = async (req, res) => {
  try {
    const { id } = req.params;
    const { responseMode } = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const allowedModes = [
      "casual",
      "professional",
      "creative",
      "educational",
      "analytical",
      "concise",
    ];

    if (
      typeof responseMode !== "string" ||
      !allowedModes.includes(responseMode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid response mode.",
      });
    }

    const conversation = await findUserConversation(id, req.user._id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    conversation.responseMode = responseMode;
    await conversation.save();

    clearUserConversationsCache(req.user._id.toString());

    return res.status(200).json({
      success: true,
      message: "Response mode updated successfully.",
      conversation,
    });
  } catch (error) {
    console.error("Update Response Mode Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update response mode.",
    });
  }
};

// Pin or unpin conversation
const updateConversationPin = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPinned } = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    if (typeof isPinned !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPinned must be a boolean.",
      });
    }

    const conversation = await findUserConversation(id, req.user._id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    conversation.isPinned = isPinned;
    await conversation.save();

    clearUserConversationsCache(req.user._id.toString());

    return res.status(200).json({
      success: true,
      message: isPinned
        ? "Conversation pinned successfully."
        : "Conversation unpinned successfully.",
      conversation,
    });
  } catch (error) {
    console.error("Pin Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update pin status.",
    });
  }
};

// Rename conversation
const renameConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Conversation title is required.",
      });
    }

    const trimmedTitle = title.trim();

    if (trimmedTitle.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Title cannot exceed 100 characters.",
      });
    }

    const conversation = await findUserConversation(id, req.user._id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    conversation.title = trimmedTitle;
    await conversation.save();

    clearUserConversationsCache(req.user._id.toString());

    return res.status(200).json({
      success: true,
      message: "Conversation renamed successfully.",
      conversation,
    });
  } catch (error) {
    console.error("Rename Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to rename conversation.",
    });
  }
};

// Archive or unarchive conversation
const updateConversationArchive = async (req, res) => {
  try {
    const { id } = req.params;
    const { isArchived } = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    if (typeof isArchived !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isArchived must be a boolean.",
      });
    }

    const conversation = await findUserConversation(id, req.user._id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    conversation.isArchived = isArchived;
    await conversation.save();

    clearUserConversationsCache(req.user._id.toString());

    return res.status(200).json({
      success: true,
      message: isArchived
        ? "Conversation archived successfully."
        : "Conversation unarchived successfully.",
      conversation,
    });
  } catch (error) {
    console.error("Archive Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update archive status.",
    });
  }
};

// Delete conversation
const deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await findUserConversation(id, req.user._id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    await Conversation.deleteOne({
      _id: id,
      user: req.user._id,
    });

    clearUserConversationsCache(req.user._id.toString());

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete conversation.",
    });
  }
};

module.exports = {
  createConversation,
  getConversations,
  getConversationById,
  updateResponseMode,
  updateConversationPin,
  renameConversation,
  updateConversationArchive,
  deleteConversation,
};
