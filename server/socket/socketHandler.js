const Message = require("../models/Message");

const roomUsers = {};
const typingUsers = {};

function socketHandler(io) {
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("joinRoom", async ({ username, room, color }) => {
      if (typeof username !== "string" || !username.trim() || username.trim().length > 20) return;
      if (typeof room !== "string" || !room.trim() || room.trim().length > 20) return;

      socket.join(room);
      socket.username = username.trim();
      socket.room = room.trim();
      const isValidHexColor = typeof color === "string" && /^#[0-9A-Fa-f]{6}$/.test(color);
      socket.color = isValidHexColor ? color : "#25D366";

      if (!roomUsers[room]) roomUsers[room] = [];
      if (!roomUsers[room].includes(username)) {
        roomUsers[room].push(username);
      }

      console.log(`${username} joined room: ${room}`);

      try {
        const history = await Message.find({ room })
          .sort({ timestamp: 1 })
          .limit(50);
        socket.emit("chatHistory", history);
      } catch (err) {
        console.error("Failed to load chat history:", err.message);
      }

      io.to(room).emit("onlineUsers", roomUsers[room]);
      io.to(room).emit("systemMessage", { message: `${username} joined the room.` });
    });

    socket.on("sendMessage", async ({ message }) => {
      if (typeof message !== "string" || !message.trim()) return;
      if (message.trim().length > 500) return;

      const payload = {
        username: socket.username,
        room: socket.room,
        message: message.trim(),
        color: socket.color,
        timestamp: new Date(),
      };

      io.to(socket.room).emit("receiveMessage", payload);

      try {
        await Message.create(payload);
      } catch (err) {
        console.error("Failed to save message:", err.message);
      }
    });

    socket.on("typing", () => {
      if (!typingUsers[socket.room]) typingUsers[socket.room] = [];
      if (!typingUsers[socket.room].includes(socket.username)) {
        typingUsers[socket.room].push(socket.username);
      }
      socket.to(socket.room).emit("typingUpdate", typingUsers[socket.room]);
    });

    socket.on("stopTyping", () => {
      if (typingUsers[socket.room]) {
        typingUsers[socket.room] = typingUsers[socket.room].filter((u) => u !== socket.username);
        socket.to(socket.room).emit("typingUpdate", typingUsers[socket.room]);
      }
    });

    socket.on("leaveRoom", () => {
      if (socket.room) {
        handleLeave(io, socket);
      }
    });

    socket.on("disconnect", () => {
      if (socket.room) {
        handleLeave(io, socket);
      }
      console.log(`${socket.username || socket.id} disconnected`);
    });
  });
}

function handleLeave(io, socket) {
  const { username, room } = socket;

  if (roomUsers[room]) {
    roomUsers[room] = roomUsers[room].filter((u) => u !== username);
    io.to(room).emit("onlineUsers", roomUsers[room]);
  }

  if (typingUsers[room]) {
    typingUsers[room] = typingUsers[room].filter((u) => u !== username);
    socket.to(room).emit("typingUpdate", typingUsers[room]);
  }

  io.to(room).emit("systemMessage", { message: `${username} left the room.` });

  socket.leave(room);
  socket.room = null;
}

module.exports = socketHandler;