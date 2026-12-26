
import express from "express";

import {
  createOrder,
  getMyOrders,
  stripeWebhook,
   requestReturn,
} from "../controllers/user/orderController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Stripe Webhook (Public - Stripe sends this request)
router.post("/webhook", stripeWebhook);

// Protected Order Routes
router.use(protect);

router.post("/create", createOrder);
router.get("/my-orders", getMyOrders);
router.post("/:orderId/return", requestReturn);

export default router;
