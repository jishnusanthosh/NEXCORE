
import express from "express";
import {
  registerUser,
  verifyEmail,
} from "../controllers/authController.js";

const router = express.Router();

// Register a new user
router.post("/register", registerUser);

// Verify user's email OTP
router.post("/verify-email", verifyEmail);

export default router;
