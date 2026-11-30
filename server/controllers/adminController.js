
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Feedback = require("../models/Feedback");

// Admin dashboard overview
const getAdminOverview = async (req, res) => {
  try {
    // Total user statistics
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = await User.countDocuments({ isActive: false });
    const totalAdmins = await User.countDocuments({ role: "admin" });

    // Conversation statistics
    const totalConversations = await Conversation.countDocuments();
    const archivedConversations = await Conversation.countDocuments({
      isArchived: true,
    });

    // Message statistics
    const totalMessages = await Message.countDocuments();
    const userMessages = await Message.countDocuments({ sender: "user" });
    const assistantMessages = await Message.countDocuments({
      sender: "assistant",
    });

    // Feedback statistics
    const totalFeedback = await Feedback.countDocuments();
    const positiveFeedback = await Feedback.countDocuments({
      rating: "positive",
    });
    const negativeFeedback = await Feedback.countDocuments({
      rating: "negative",
    });

    // Recent users
    const recentUsers = await User.find()
      .select("name email role isActive createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent conversations
    const recentConversations = await Conversation.find()
      .select("title user createdAt updatedAt isArchived")
      .populate("user", "name email")
      .sort({ updatedAt: -1 })
      .limit(5);

    // Recent feedback
    const recentFeedback = await Feedback.find()
      .select("rating comment createdAt user")
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    // Daily user registrations and messages (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyUsers = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailyMessages = await Message.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill missing dates with zero
    const last7Days = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo);
      date.setDate(date.getDate() + i);

      const dateKey = date.toISOString().split("T")[0];

      last7Days.push({
        date: dateKey,
        users:
          dailyUsers.find((item) => item._id === dateKey)?.count || 0,
        messages:
          dailyMessages.find((item) => item._id === dateKey)?.count || 0,
      });
    }

    res.status(200).json({
      success: true,
      overview: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers,
          admins: totalAdmins,
        },
        conversations: {
          total: totalConversations,
          archived: archivedConversations,
        },
        messages: {
          total: totalMessages,
          user: userMessages,
          assistant: assistantMessages,
        },
        feedback: {
          total: totalFeedback,
          positive: positiveFeedback,
          negative: negativeFeedback,
        },
      },
      charts: {
        last7Days,
      },
      recent: {
        users: recentUsers,
        conversations: recentConversations,
        feedback: recentFeedback,
      },
    });
  } catch (error) {
    console.error("Admin overview error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to load admin dashboard data.",
    });
  }
};

module.exports = {
  getAdminOverview,
};
