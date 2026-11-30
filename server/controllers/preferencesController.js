
const User = require("../models/User");

// Get logged-in user's preferences
const getPreferences = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "preferences"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      preferences: user.preferences,
    });
  } catch (error) {
    console.error("Get Preferences Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve preferences.",
    });
  }
};

// Update logged-in user's preferences
const updatePreferences = async (req, res) => {
  try {
    const { theme, assistantName } = req.body;

    const allowedThemes = ["dark", "light", "system"];

    if (
      theme !== undefined &&
      !allowedThemes.includes(theme)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid theme selected.",
      });
    }

    if (
      assistantName !== undefined &&
      (
        typeof assistantName !== "string" ||
        assistantName.trim().length < 2 ||
        assistantName.trim().length > 30
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Assistant name must be between 2 and 30 characters.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (theme !== undefined) {
      user.preferences.theme = theme;
    }

    if (assistantName !== undefined) {
      user.preferences.assistantName = assistantName.trim();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Preferences updated successfully.",
      preferences: user.preferences,
    });
  } catch (error) {
    console.error("Update Preferences Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update preferences.",
    });
  }
};

module.exports = {
  getPreferences,
  updatePreferences,
};
