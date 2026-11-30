
require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");
const mongoose = require("mongoose");

const promoteAdmin = async () => {
  try {
    const email = process.argv[2]?.trim().toLowerCase();

    if (!email) {
      console.error("Please provide the user's email address.");
      console.error("Usage: node scripts/promoteAdmin.js email@example.com");
      process.exitCode = 1;
      return;
    }

    await connectDB();

    const user = await User.findOne({ email });

    if (!user) {
      console.error("User not found.");
      process.exitCode = 1;
      return;
    }

    if (user.role === "admin") {
      console.log("This user is already an admin.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("Admin role assigned successfully!");
    console.log(`Name: ${user.name}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role: ${user.role}`);
  } catch (error) {
    console.error("Admin promotion failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

promoteAdmin();
