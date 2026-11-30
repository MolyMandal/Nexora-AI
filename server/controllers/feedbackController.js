
const mongoose = require("mongoose");
const Feedback = require("../models/Feedback");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

// Submit feedback for a message
const createFeedback = async (req, res) => {
  try {
    const { conversationId, messageId, rating, comment } = req.body || {};

    // Validate required fields
    if (!conversationId || !messageId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Please provide conversationId, messageId and rating.",
      });
    }

    // Validate MongoDB IDs
    if (
      !mongoose.Types.ObjectId.isValid(conversationId) ||
      !mongoose.Types.ObjectId.isValid(messageId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation or message ID.",
      });
    }

    // Validate rating
    if (!["positive", "negative"].includes(rating)) {
      return res.status(400).json({
        success: false,
        message: "Rating must be positive or negative.",
      });
    }

    // Validate comment
    if (comment !== undefined && typeof comment !== "string") {
      return res.status(400).json({
        success: false,
        message: "Comment must be valid text.",
      });
    }

    const trimmedComment = (comment || "").trim();

    if (trimmedComment.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1,000 characters.",
      });
    }

    // Verify conversation ownership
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

    // Verify message belongs to the conversation
    const message = await Message.findOne({
      _id: messageId,
      conversation: conversationId,
      sender: "assistant",
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Assistant message not found.",
      });
    }

    // Create feedback
    const feedback = await Feedback.create({
      user: req.user._id,
      conversation: conversationId,
      message: messageId,
      rating,
      comment: trimmedComment,
    });

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully.",
      feedback,
    });
  } catch (error) {
    console.error("Create Feedback Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted feedback for this message.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to submit feedback.",
    });
  }
};

// Get feedback submitted by logged-in user
const getUserFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({
      user: req.user._id,
    })
      .populate("conversation", "title")
      .populate("message", "content sender")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    console.error("Get Feedback Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve feedback.",
    });
  }
};

module.exports = {
  createFeedback,
  getUserFeedback,
};
