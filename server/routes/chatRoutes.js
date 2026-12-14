
import express from "express";

import {
  createChat,
  getChats,
  getChatById,
  sendMessage,
  deleteChat,
} from "../controllers/user/chatController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All chat routes require authentication.
router.use(authMiddleware);

// Create a new conversation.
router.post("/chats", createChat);

// Get all conversations.
router.get("/chats", getChats);

// Get a specific conversation.
router.get("/chats/:chatId", getChatById);

// Send a message.
router.post("/chats/:chatId/messages", sendMessage);

// Delete a conversation.
router.delete("/chats/:chatId", deleteChat);

export default router;
