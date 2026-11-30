
const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      default: "New Conversation",
      trim: true,
      maxlength: 100,
    },

    model: {
      type: String,
      default: "Nexora AI",
    },

    // Selected AI assistant for this conversation
    assistantName: {
      type: String,
      enum: [
        "Financial Insights",
        "Career Advisor",
        "Business Analyst",
        "Study Assistance",
        "Health & Personal Growth Coach",
        "Writing Assistance",
        "Research Analyst",
        "Tech & Coding Assistant",
      ],
      default: "Study Assistance",
    },

    // AI response style for this conversation
    responseMode: {
      type: String,
      enum: [
        "casual",
        "professional",
        "creative",
        "educational",
        "analytical",
        "concise",
      ],
      default: "casual",
    },

    isPinned: {
      type: Boolean,
      default: false,
    },

    isArchived: {
      type: Boolean,
      default: false,
    },

    // Conversation sharing
    isShared: {
      type: Boolean,
      default: false,
    },

    shareToken: {
      type: String,
      default: null,
    },

    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Optimized index for fetching a user's active conversations
conversationSchema.index({
  user: 1,
  isArchived: 1,
  isPinned: -1,
  updatedAt: -1,
});

const Conversation = mongoose.model(
  "Conversation",
  conversationSchema
);

module.exports = Conversation;
