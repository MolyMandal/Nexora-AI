
const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    message: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      required: true,
    },

    rating: {
      type: String,
      enum: ["positive", "negative"],
      required: true,
    },

    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate feedback from the same user
// on the same message
feedbackSchema.index(
  { user: 1, message: 1 },
  { unique: true }
);

const Feedback = mongoose.model("Feedback", feedbackSchema);

module.exports = Feedback;
