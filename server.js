  const express = require("express");
  const http = require("http");
  const { Server } = require("socket.io");
  const cors = require("cors");
  const dotenv = require("dotenv")

  dotenv.config()

  const app = express();
  app.use(cors());
  app.use(express.json());

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: "*", 
      methods: ["GET", "POST"],
    },
  });

  // Socket connection
  io.on("connection", (socket) => {
    // console.log("User connected:", socket.id);

    // Join room for chat between two users
    socket.on("joinRoom", ({ senderId, receiverId }) => {
      const room = getRoomName(senderId, receiverId);
      socket.join(room);
      // console.log(`User ${senderId} joined room ${room}`);
    });

    // Send message
    socket.on("sendMessage", async (msgData) => {
      const { senderId, receiverId } = msgData;
      const room = getRoomName(senderId, receiverId);
      socket.to(room).emit("receiveMessage", msgData);
    });

    socket.on("disconnect", () => {
      // console.log("User disconnected:", socket.id);
    });
  });

  function getRoomName(user1, user2) {
    return [user1, user2].sort().join("_");
  }

  // Start server
 
  server.listen(process.env.PORT || 5000, () => console.log(`Socket server running on port ${process.env.PORT || 5000}`));
