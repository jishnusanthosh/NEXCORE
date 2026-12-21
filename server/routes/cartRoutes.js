import express from "express";

import {
  getCart,
  addToCart,
  updateCart,
  removeFromCart,
  clearCart,
} from "../controllers/user/cartController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getCart);
router.post("/add", addToCart);
router.put("/update/:productId", updateCart);
router.delete("/remove/:productId", removeFromCart);
router.delete("/clear", clearCart);

export default router;