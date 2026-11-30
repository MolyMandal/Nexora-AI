
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    sender: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    attachments: [
      {
        name: String,
        url: String,
        type: String,
        size: Number,
      },
    ],

    model: {
      type: String,
      default: "Nexora AI",
    },

    tokens: {
      prompt: {
        type: Number,
        default: 0,
      },
      completion: {
        type: Number,
        default: 0,
      },
      total: {
        type: Number,
        default: 0,
      },
    },

    feedback: {
      rating: {
        type: String,
        enum: ["like", "dislike", null],
        default: null,
      },
      comment: {
        type: String,
        default: "",
      },
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for faster conversation message retrieval
messageSchema.index({ conversation: 1, createdAt: 1 });

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;
