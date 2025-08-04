const express = require("express");
const http = require("http");
const socketIo = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files
app.use(express.static("public"));

// Store connected users
let connectedUsers = {};

io.on("connection", (socket) => {
  console.log("👤 New user connected:", socket.id);

  // Handle user joining
  socket.on("user_join", (username) => {
    connectedUsers[socket.id] = username;

    // Notify everyone about new user
    socket.broadcast.emit("user_joined", username);

    // Send current user count to everyone
    io.emit("user_count", Object.keys(connectedUsers).length);

    console.log(`✅ ${username} joined the chat`);
  });

  // Handle chat messages
  socket.on("chat_message", (data) => {
    const username = connectedUsers[socket.id];

    // Broadcast message to all users
    io.emit("message_received", {
      username: username,
      message: data.message,
      timestamp: new Date().toLocaleTimeString(),
    });

    console.log(`💬 ${username}: ${data.message}`);
  });

  // Handle typing indicator
  socket.on("typing", () => {
    const username = connectedUsers[socket.id];
    socket.broadcast.emit("user_typing", username);
  });

  socket.on("stop_typing", () => {
    socket.broadcast.emit("user_stop_typing");
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    const username = connectedUsers[socket.id];
    delete connectedUsers[socket.id];

    if (username) {
      // Notify everyone about user leaving
      socket.broadcast.emit("user_left", username);

      // Update user count
      io.emit("user_count", Object.keys(connectedUsers).length);

      console.log(`👋 ${username} left the chat`);
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`🚀 Chat server running on http://localhost:${PORT}`);
});