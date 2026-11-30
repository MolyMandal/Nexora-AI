
const express = require("express");
const router = express.Router();

const { protect, adminOnly } = require("../middleware/authMiddleware");
const { getAdminOverview } = require("../controllers/adminController");

// Protect all admin routes
router.use(protect, adminOnly);

// Admin dashboard overview
router.get("/overview", getAdminOverview);

module.exports = router;
