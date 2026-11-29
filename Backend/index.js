
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import dns from "dns";
import jwt from "jsonwebtoken";
import { createServer } from "http";
import { Server } from "socket.io";

import User from "./models/user.js";
import userroutes from "./routes/userroutes.js";
import messageRoutes from "./routes/MessageRoutes.js";

dotenv.config();

const app = express();
const server = createServer(app);

const port = process.env.PORT || 3004;

dns.setServers(["8.8.8.8"]);

const allowedOrigins = [
  "http://localhost:5173",
  "https://chat-app-ropi.vercel.app",
  "https://chat-app-silk-mu-87.vercel.app",
];


app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

const onlineUsers = new Map();

io.use(async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";

    const tokenCookie = cookieHeader
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith("token="));

    if (!tokenCookie) {
      return next(new Error("Unauthorized"));
    }

    const token = decodeURIComponent(
      tokenCookie.slice("token=".length)
    );

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const authenticatedUser = await User.findById(
      decoded.userId
    ).select("_id");

    if (!authenticatedUser) {
      return next(new Error("User not found"));
    }

    socket.data.userId = authenticatedUser._id.toString();

    next();
  } catch (error) {
    console.error("Socket authentication error:", error.message);
    next(new Error("Socket authentication failed"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.data.userId;

  socket.join(userId);

  const wasOffline = !onlineUsers.has(userId);

  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }

  onlineUsers.get(userId).add(socket.id);

  console.log("User connected:", userId);

  socket.emit("onlineUsers", Array.from(onlineUsers.keys()));

  if (wasOffline) {
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  }

  socket.on("disconnect", () => {
    const userSockets = onlineUsers.get(userId);

    if (userSockets) {
      userSockets.delete(socket.id);

      if (userSockets.size === 0) {
        onlineUsers.delete(userId);

        console.log("User disconnected:", userId);

        io.emit("onlineUsers", Array.from(onlineUsers.keys()));
      }
    }
  });
});

app.use("/user", userroutes);
app.use("/message", messageRoutes);

app.get("/", (req, res) => {
  res.send("Baatchit server is running");
});

try {
  await mongoose.connect(process.env.mongodb_url);

  console.log("MongoDB connected successfully");

  server.listen(port, () => {
    console.log(`Server running on ${port}`);
  });
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}
