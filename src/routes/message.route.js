const express = require("express");
const router = express.Router();
const messageController = require("../controllers/message.controller");
const { isLoggedIn } = require("../middleware/auth.middleware");

router.get("/", isLoggedIn, messageController.getConversations);
router.get("/:conversationId", isLoggedIn, messageController.getConversation);
router.post("/", isLoggedIn, messageController.createConversation);
router.post("/:conversationId/messages", isLoggedIn, messageController.sendMessage);

module.exports = router;