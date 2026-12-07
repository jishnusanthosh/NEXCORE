
import express from "express";

import adminAuthMiddleware from "../middleware/adminAuthMiddleware.js";

import {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/admin/adminProductController.js";

const router = express.Router();

// All routes below require admin authentication
router.use(adminAuthMiddleware);

// GET: View all products
router.get("/products", getAllProducts);

// POST: Add new product
router.post("/products", addProduct);

// PUT: Update product
router.put("/products/:id", updateProduct);

// DELETE: Delete product
router.delete("/products/:id", deleteProduct);

export default router;
