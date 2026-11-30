
const crypto = require("crypto");
const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

// Generate or enable a share link
const createShareLink = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await Conversation.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // Reuse existing token if already shared
    if (!conversation.isShared || !conversation.shareToken) {
      conversation.shareToken = crypto.randomBytes(32).toString("hex");
      conversation.isShared = true;
      await conversation.save();
    }

    return res.status(200).json({
      success: true,
      shareToken: conversation.shareToken,
      shareUrl: `${process.env.CLIENT_URL}/shared/${conversation.shareToken}`,
      message: "Conversation shared successfully.",
    });
  } catch (error) {
    console.error("Create Share Link Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create share link.",
    });
  }
};

// Revoke share link
const revokeShareLink = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await Conversation.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    conversation.isShared = false;
    conversation.shareToken = null;

    await conversation.save();

    return res.status(200).json({
      success: true,
      message: "Sharing has been revoked.",
    });
  } catch (error) {
    console.error("Revoke Share Link Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to revoke sharing.",
    });
  }
};

// Fetch publicly shared conversation
const getSharedConversation = async (req, res) => {
  try {
    const { token } = req.params;

    const conversation = await Conversation.findOne({
      shareToken: token,
      isShared: true,
    }).select("title model createdAt");

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "This shared conversation is unavailable.",
      });
    }

    const messages = await Message.find({
      conversation: conversation._id,
    })
      .sort({ createdAt: 1 })
      .select("sender content createdAt");

    return res.status(200).json({
      success: true,
      conversation,
      messages,
    });
  } catch (error) {
    console.error("Get Shared Conversation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load shared conversation.",
    });
  }
};

module.exports = {
  createShareLink,
  revokeShareLink,
  getSharedConversation,
};
