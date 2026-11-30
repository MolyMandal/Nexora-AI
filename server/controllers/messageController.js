const mongoose = require("mongoose");
const Message = require("../models/Message");
const Conversation = require("../models/Conversation");
const { clearUserConversationsCache } = require("../utils/cache");

// Generate a readable conversation title from the first user message.
const generateConversationTitle = (content) => {
  const cleanedContent = content
    .replace(/\s+/g, " ")
    .trim();

  if (cleanedContent.length <= 50) {
    return cleanedContent;
  }

  const words = cleanedContent.split(" ");
  let title = "";

  for (const word of words) {
    if (`${title} ${word}`.trim().length > 50) break;

    title = `${title} ${word}`.trim();
  }

  return `${title.trim()}...`;
};

// Create a new message
const createMessage = async (req, res) => {
  try {
    const { conversationId, content, sender } = req.body || {};

    // Validate required fields
    if (!conversationId || typeof content !== "string" || !sender) {
      return res.status(400).json({
        success: false,
        message: "Please provide conversationId, content and sender.",
      });
    }

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    // Prevent clients from impersonating the AI
    if (sender !== "user") {
      return res.status(403).json({
        success: false,
        message: "Only user messages can be created through this endpoint.",
      });
    }

    // Validate message content
    const trimmedContent = content.trim();

    if (!trimmedContent) {
      return res.status(400).json({
        success: false,
        message: "Message content cannot be empty.",
      });
    }

    if (trimmedContent.length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 10,000 characters.",
      });
    }

    // Check conversation ownership
    const conversation = await Conversation.findOne({
      _id: conversationId,
      user: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // Generate a title from the first user message.
    if (conversation.title === "New Conversation") {
      conversation.title = generateConversationTitle(trimmedContent);
    }

    // Create message
    const message = await Message.create({
      conversation: conversationId,
      sender: "user",
      content: trimmedContent,
    });

    // Update conversation timestamp
    conversation.lastMessageAt = new Date();
    await conversation.save();

    // Clear cached conversation list
    clearUserConversationsCache(req.user._id.toString());

    return res.status(201).json({
      success: true,
      message: "Message created successfully.",
      data: message,
    });
  } catch (error) {
    console.error("Create Message Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create message.",
    });
  }
};

// Get all messages in a conversation
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    // Check conversation ownership
    const conversation = await Conversation.findOne({
      _id: conversationId,
      user: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // Retrieve messages in chronological order
    const messages = await Message.find({
      conversation: conversationId,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get Messages Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve messages.",
    });
  }
};

// Rate an AI response
const rateMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { rating } = req.body || {};

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    // Validate rating
    if (!["like", "dislike"].includes(rating)) {
      return res.status(400).json({
        success: false,
        message: "Rating must be either like or dislike.",
      });
    }

    // Find message
    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    // Only assistant messages can be rated
    if (message.sender !== "assistant") {
      return res.status(400).json({
        success: false,
        message: "Only AI responses can be rated.",
      });
    }

    // Verify conversation ownership
    const conversation = await Conversation.findOne({
      _id: message.conversation,
      user: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // Save rating
    message.feedback.rating = rating;
    await message.save();

    return res.status(200).json({
      success: true,
      message: "Feedback submitted successfully.",
      data: {
        messageId: message._id,
        feedback: message.feedback,
      },
    });
  } catch (error) {
    console.error("Rate Message Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to submit feedback.",
    });
  }
};

module.exports = {
  createMessage,
  getMessages,
  rateMessage,
};