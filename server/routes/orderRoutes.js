
import express from "express";

import {
  createOrder,
  getMyOrders,
  stripeWebhook,
  requestReturn,
} from "../controllers/user/orderController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// STRIPE WEBHOOK
// Public route: Stripe does not send your customer JWT.
router.post("/webhook", stripeWebhook);

// PROTECTED ORDER ROUTES
router.use(protect);

router.post("/create", createOrder);
router.get("/my-orders", getMyOrders);
router.post("/:orderId/return", requestReturn);

export default router;
