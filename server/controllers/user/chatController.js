
import mongoose from "mongoose";

import Chat from "../../models/Chat.js";
import { askAI } from "../../services/aiservices.js";
import { getRelevantProducts } from "../../services/productRecommendationService.js";

// CREATE NEW CHAT
export const createChat = async (req, res) => {
  try {
    const chat = await Chat.create({
      user: req.user.userId,
      title: "New Chat",
      messages: [],
    });

    return res.status(201).json({
      success: true,
      message: "Chat created successfully",
      chat,
    });
  } catch (error) {
    console.error("CREATE CHAT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create chat",
    });
  }
};

// GET ALL USER CHATS
export const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      user: req.user.userId,
    })
      .select("title messages createdAt updatedAt")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      chats,
    });
  } catch (error) {
    console.error("GET CHATS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversations",
    });
  }
};

// GET SINGLE CHAT
export const getChatById = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    const chat = await Chat.findOne({
      _id: chatId,
      user: req.user.userId,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    return res.status(200).json({
      success: true,
      chat,
    });
  } catch (error) {
    console.error("GET CHAT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversation",
    });
  }
};

// SEND MESSAGE
export const sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const userMessage = message.trim();

    if (userMessage.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 2000 characters",
      });
    }

    const chat = await Chat.findOne({
      _id: chatId,
      user: req.user.userId,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    // Get previous conversation history for AI
    const previousMessages = chat.messages.slice(-10).map((item) => ({
      role: item.role,
      content: item.content,
    }));

    // Search products using only the latest user message
    const recommendation = await getRelevantProducts(userMessage);

    const matchedProducts = recommendation.products || [];

    console.log("AI PRODUCT SEARCH:", {
      searchMessage: userMessage,
      categories: recommendation.categories,
      budget: recommendation.budget,
      matchedProducts: matchedProducts.length,
      matchedProductNames: matchedProducts.map((product) => product.name),
    });

    // Generate AI response using conversation history
    const reply = await askAI(
      userMessage,
      matchedProducts,
      previousMessages
    );

    // Save customer message
    chat.messages.push({
      role: "user",
      content: userMessage,
      createdAt: new Date(),
    });

    // Save assistant response and recommended products
    chat.messages.push({
      role: "assistant",
      content: reply,
      products: matchedProducts,
      createdAt: new Date(),
    });

    // Generate chat title from first customer message
    if (!chat.title || chat.title === "New Chat") {
      chat.title =
        userMessage.length > 40
          ? `${userMessage.substring(0, 40)}...`
          : userMessage;
    }

    await chat.save();

    return res.status(200).json({
      success: true,
      message: "Message sent successfully",
      reply,
      chat,
      products: matchedProducts,
    });
  } catch (error) {
    console.error("AI CHAT ERROR:", error.message);

    console.error("AI PROVIDER ERROR:", error.response?.data || error.stack);

    return res.status(500).json({
      success: false,
      message: "Failed to process your message",
    });
  }
};

// DELETE CHAT
export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    const chat = await Chat.findOneAndDelete({
      _id: chatId,
      user: req.user.userId,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chat deleted successfully",
    });
  } catch (error) {
    console.error("DELETE CHAT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete chat",
    });
  }
};
