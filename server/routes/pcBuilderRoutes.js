
import express from "express";
import {
  getPCBuilderProducts,
  checkCompatibility,
} from "../controllers/user/pcBuilderController.js";

const router = express.Router();

// Get available components
router.get("/products", getPCBuilderProducts);

// Check PC compatibility
router.post("/check-compatibility", checkCompatibility);

export default router;
