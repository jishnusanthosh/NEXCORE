
import express from "express";

import {
  getMyProfile,
  updateMyProfile,
} from "../controllers/user/profileController.js";

import {
  getMyWallet,
} from "../controllers/user/walletController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All user routes require login
router.use(protect);

// CUSTOMER PROFILE
router.get("/", getMyProfile);
router.put("/", updateMyProfile);

// CUSTOMER WALLET
router.get("/wallet", getMyWallet);

export default router;
