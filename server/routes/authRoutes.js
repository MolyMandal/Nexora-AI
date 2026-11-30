
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const {
  getPreferences,
  updatePreferences,
} = require("../controllers/preferencesController");

const { protect } = require("../middleware/authMiddleware");

// Register a new user
router.post("/register", registerUser);

// Login an existing user
router.post("/login", loginUser);

// Get logged-in user's profile
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      avatar: req.user.avatar,
      isActive: req.user.isActive,
    },
  });
});

// Get logged-in user's preferences
router.get("/preferences", protect, getPreferences);

// Update logged-in user's preferences
router.put("/preferences", protect, updatePreferences);

module.exports = router;
