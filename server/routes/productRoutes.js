
import express from "express";

import {
  getProducts,
  getFeaturedProducts,
  getProductById,
  getPublicCategories,
} from "../controllers/user/productController.js";

const router = express.Router();

// PUBLIC CATEGORIES
router.get("/categories", getPublicCategories);

// PRODUCT ROUTES
router.get("/", getProducts);
router.get("/featured", getFeaturedProducts);
router.get("/:id", getProductById);

export default router;
