
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");

const authRoutes = require("./routes/authRoutes");
const conversationRoutes = require("./routes/conversationRoutes");
const messageRoutes = require("./routes/messageRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const aiRoutes = require("./routes/aiRoutes");
const adminRoutes = require("./routes/adminRoutes");
const shareRoutes = require("./routes/shareRoutes"); // NEW

const app = express();
const server = http.createServer(app);

// Trusted frontend origin
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// CORS configuration
const corsOptions = {
  origin: CLIENT_URL,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
};

// Socket.IO configuration
const io = new Server(server, {
  cors: corsOptions,
});

// Security and middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "10kb" }));

// Make Socket.IO available to API controllers
app.set("io", io);

// Socket.IO JWT authentication
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error("Server authentication configuration error"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return next(new Error("Invalid or inactive user"));
    }

    socket.userId = user._id.toString();

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});

// Socket.IO events
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.userId}`);

  socket.on("join-conversation", async (conversationId) => {
    try {
      const Conversation = require("./models/Conversation");

      const conversation = await Conversation.findOne({
        _id: conversationId,
        user: socket.userId,
      }).select("_id");

      if (!conversation) {
        return socket.emit("socket-error", {
          message: "Conversation not found or access denied.",
        });
      }

      socket.join(`conversation:${conversationId}`);
    } catch (error) {
      socket.emit("socket-error", {
        message: "Unable to join conversation.",
      });
    }
  });

  socket.on("leave-conversation", (conversationId) => {
    socket.leave(`conversation:${conversationId}`);
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.userId}`);
  });
});

// Test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Nexora AI Backend!",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/share", shareRoutes); // NEW

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    server.listen(PORT, () => {
      console.log(`Nexora AI server running on port ${PORT}`);
      console.log("Socket.IO server is ready");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
