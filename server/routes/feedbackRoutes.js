
const express = require("express");
const router = express.Router();

const {
  createFeedback,
  getUserFeedback,
} = require("../controllers/feedbackController");

const { protect } = require("../middleware/authMiddleware");

// Protect all feedback routes
router.use(protect);

// Submit feedback
router.post("/", createFeedback);

// Get logged-in user's feedback
router.get("/", getUserFeedback);

module.exports = router;
