import express from "express";

import {
  getProducts,
  getFeaturedProducts,
  getProductById,
} from "../controllers/user/productController.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/featured", getFeaturedProducts);
router.get("/:id", getProductById);

export default router;