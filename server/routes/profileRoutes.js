
import express from "express";

import {
  getMyProfile,
  updateMyProfile,
} from "../controllers/user/profileController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All profile routes require login
router.use(protect);

// Get customer profile
router.get("/", getMyProfile);

// Update customer profile
router.put("/", updateMyProfile);

export default router;
