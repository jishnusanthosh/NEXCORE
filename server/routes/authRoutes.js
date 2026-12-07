import express from "express";

import { registerUser } from "../controllers/user/registerController.js";
import { loginUser } from "../controllers/user/loginController.js";
import { verifyEmail } from "../controllers/user/otpController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/verify-email", verifyEmail);

export default router;