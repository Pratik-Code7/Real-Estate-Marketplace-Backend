const Conversation = require("../models/message.model");
const User = require("../models/user.model");
const Property = require("../models/property.model");

// Get all conversations for current user
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const conversations = await Conversation.find({
      participants: { $in: [userId] },
    })
      .populate("participants", "name email profilePic role")
      .populate("property", "title type location address price status images")
      .sort({ lastMessageTime: -1 });

    res.json({ conversations });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single conversation with messages
exports.getConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    const conversation = await Conversation.findById(conversationId)
      .populate("participants", "name email profilePic role")
      .populate("property", "title type location address price status images")
      .populate("messages.sender", "name email profilePic role");

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    // Check if user is participant
    if (
      !conversation.participants.some(
        (p) => p._id.toString() === userId.toString(),
      )
    ) {
      return res
        .status(403)
        .json({ error: "Not authorized to view this conversation" });
    }

    // Mark messages as read for current user
    conversation.unreadBy = conversation.unreadBy.filter(
      (id) => id.toString() !== userId.toString(),
    );
    await conversation.save();

    res.json({ conversation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create or reuse existing conversation for user + recipient + property
exports.createConversation = async (req, res) => {
  try {
    const { recipientId, propertyId, initialMessage } = req.body;
    const senderId = req.user._id;
    const validPropertyId = propertyId || null;

    // Check if conversation already exists for this exact user + owner + propertyId combination
    let existingConversation = await Conversation.findOne({
      participants: { $all: [senderId, recipientId] },
      property: validPropertyId,
    })
      .populate("participants", "name email profilePic role")
      .populate("property", "title type location address price status images");

    if (existingConversation) {
      // If an initial inquiry message was provided, append it to the existing conversation
      if (initialMessage && initialMessage.trim()) {
        existingConversation.messages.push({
          sender: senderId,
          text: initialMessage.trim(),
          timestamp: new Date(),
          read: false,
        });
        existingConversation.lastMessage = initialMessage.trim();
        existingConversation.lastMessageTime = new Date();
        if (!existingConversation.unreadBy.includes(recipientId)) {
          existingConversation.unreadBy.push(recipientId);
        }
        await existingConversation.save();
      }

      return res.json({ conversation: existingConversation, isExisting: true });
    }

    // Get recipient and sender to check permissions
    const recipient = await User.findById(recipientId);
    const sender = await User.findById(senderId);

    if (!recipient) {
      return res.status(404).json({ error: "Recipient user not found" });
    }

    // Role-based messaging permissions
    const canMessage = checkMessagingPermission(sender, recipient);
    if (!canMessage.allowed) {
      return res.status(403).json({ error: canMessage.reason });
    }

    // Create new conversation
    const messages = [];
    if (initialMessage && initialMessage.trim()) {
      messages.push({
        sender: senderId,
        text: initialMessage.trim(),
        timestamp: new Date(),
        read: false,
      });
    }

    const conversation = new Conversation({
      participants: [senderId, recipientId],
      property: validPropertyId,
      messages: messages,
      lastMessage: initialMessage ? initialMessage.trim() : "",
      lastMessageTime: new Date(),
      unreadBy: [recipientId],
    });

    await conversation.save();
    await conversation.populate("participants", "name email profilePic role");
    if (validPropertyId) {
      await conversation.populate("property", "title type location address price status images");
    }

    res.status(201).json({ conversation, isExisting: false });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Send message in conversation
exports.sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;
    const senderId = req.user._id;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    // Check if user is participant
    if (
      !conversation.participants.some(
        (p) => p.toString() === senderId.toString(),
      )
    ) {
      return res
        .status(403)
        .json({ error: "Not authorized to send in this conversation" });
    }

    // Add message
    const message = {
      sender: senderId,
      text: text.trim(),
      timestamp: new Date(),
      read: false,
    };

    conversation.messages.push(message);
    conversation.lastMessage = text.trim();
    conversation.lastMessageTime = new Date();

    // Mark other participant as unread
    const otherParticipant = conversation.participants.find(
      (p) => p.toString() !== senderId.toString(),
    );
    if (otherParticipant && !conversation.unreadBy.includes(otherParticipant)) {
      conversation.unreadBy.push(otherParticipant);
    }

    await conversation.save();
    await conversation.populate("participants", "name email profilePic role");
    await conversation.populate("property", "title type location address price status images");
    await conversation.populate("messages.sender", "name email profilePic role");

    res.json({ message, conversation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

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

  // Tenant can message admin
  if (sender.role === "tenant" && recipient.role === "admin") {
    return { allowed: true };
  }
  // Owner can message admin
  if (sender.role === "owner" && recipient.role === "admin") {
    return { allowed: true };
  }

  // Admin can message tenant (already covered by admin rule above)

  // Tenant cannot message tenant
  if (sender.role === "tenant" && recipient.role === "tenant") {
    return { allowed: false, reason: "Tenants cannot message other tenants" };
  }

  return {
    allowed: false,
    reason: "Messaging not allowed between these roles",
  };
}
