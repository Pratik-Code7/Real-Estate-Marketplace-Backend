const { createServer } = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const User = require("./src/models/user.model");
const Conversation = require("./src/models/message.model");

const app = require("./src/app");

const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  },
});

// Store user ID -> socket ID mapping
const users = {};

io.on("connection", (socket) => {
  console.log("Backend User connected:", socket.id);

  // Register user with their socket
  socket.on("register", async (userId) => {
    users[userId] = socket.id;
    console.log("Backend User registered:", userId, "with socket:", socket.id);

    // Join user's personal room for targeted messages
    socket.join(userId);
  });

  // Handle private messages
  socket.on("private_message", async (data) => {
    const { to, from, message, timestamp, conversationId, propertyId } = data;
    console.log("Private message from", from, "to", to);

    try {
      // Get sender and recipient to check permissions
      const sender = await User.findById(from);
      const recipient = await User.findById(to);

      if (!sender || !recipient) {
        socket.emit("error", { message: "User not found" });
        return;
      }

      // Check permissions
      const canMessage = checkMessagingPermission(sender, recipient);
      if (!canMessage.allowed) {
        socket.emit("error", { message: canMessage.reason });
        return;
      }

      let conversation = null;
      if (conversationId) {
        conversation = await Conversation.findById(conversationId);
      }

      // If not found by conversationId, find or create existing for [from, to] + propertyId
      if (!conversation && to && from) {
        const validPropertyId = propertyId || null;
        conversation = await Conversation.findOne({
          participants: { $all: [from, to] },
          property: validPropertyId,
        });

        if (!conversation) {
          conversation = new Conversation({
            participants: [from, to],
            property: validPropertyId,
            messages: [],
            unreadBy: [to],
          });
        }
      }

      // Save message to conversation
      if (conversation) {
        conversation.messages.push({
          sender: from,
          text: message,
          timestamp: new Date(timestamp || Date.now()),
          read: false,
        });
        conversation.lastMessage = message;
        conversation.lastMessageTime = new Date();

        // Mark recipient as unread
        if (!conversation.unreadBy.includes(to)) {
          conversation.unreadBy.push(to);
        }

        await conversation.save();
        await conversation.populate("property", "title type location address price status images");
      }

      const activeConvId = conversation ? conversation._id : conversationId;

      // Send to specific user if they're online
      if (users[to]) {
        io.to(users[to]).emit("private_message", {
          from,
          message,
          timestamp: timestamp || new Date().toISOString(),
          conversationId: activeConvId,
          property: conversation?.property || null,
          msgId: data.msgId,
        });
      }
    } catch (error) {
      console.error("Error handling private message:", error);
      socket.emit("error", { message: "Failed to send message" });
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    // Remove user from mapping
    for (const userId in users) {
      if (users[userId] === socket.id) {
        delete users[userId];
        break;
      }
    }
  });
});

// Check messaging permissions based on roles
function checkMessagingPermission(sender, recipient) {
  // Admin can message anyone
  if (sender.role === "admin") {
    return { allowed: true };
  }

  // Owner can message other owners
  if (sender.role === "owner" && recipient.role === "owner") {
    return { allowed: true };
  }

  // Tenant can message owner
  if (sender.role === "tenant" && recipient.role === "owner") {
    return { allowed: true };
  }

  // Owner can message tenant (reply)
  if (sender.role === "owner" && recipient.role === "tenant") {
    return { allowed: true };
  }
  // send btwn admin also
  if (sender.role === "tenant" && recipient.role === "admin") {
    return { allowed: true };
  }
  if (sender.role === "owner" && recipient.role === "admin") {
    return { allowed: true };
  }

  // Tenant cannot message tenant
  if (sender.role === "tenant" && recipient.role === "tenant") {
    return { allowed: false, reason: "Tenants cannot message other tenants" };
  }

  return {
    allowed: false,
    reason: "Messaging not allowed between these roles",
  };
}

// Manual fallback if port 3000 is stuck (Windows/PowerShell):
// netstat -ano | findstr :3000
// taskkill /PID <pid> /F

const port = process.env.PORT || 3000;

server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('Error: Port 3000 already in use. Please kill the existing process.');
    console.error('Run: netstat -ano | findstr :3000');
    console.error('Then: taskkill /PID <pid> /F');
  } else {
    console.error('Server error:', err);
  }
});
