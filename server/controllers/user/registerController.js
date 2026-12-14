
import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import sendVerificationEmail from "../../services/emailServices.js";

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const hashOTP = (otp) => {
  return crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(otp)
    .digest("hex");
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    if (name.trim().length < 3 || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Invalid name or password length",
      });
    }

    if (!process.env.OTP_SECRET) {
      return res.status(500).json({
        success: false,
        message: "OTP configuration missing",
      });
    }

    const userEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: userEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: existingUser.isEmailVerified
          ? "Email already registered"
          : "Please verify your existing account",
      });
    }

    const otp = generateOTP();

    console.log("Registration: creating user...");

    const user = await User.create({
      name: name.trim(),
      email: userEmail,
      password: await bcrypt.hash(password, 12),
      otpHash: hashOTP(otp),
      otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
      otpLastSentAt: new Date(),
      role: "user",
    });

    console.log("Registration: user saved:", user._id.toString());

    try {
      await sendVerificationEmail(user.email, otp);

      console.log("Registration: verification email sent");
    } catch (emailError) {
      console.error("Registration email failed:", emailError.message);

      return res.status(201).json({
        success: true,
        emailSent: false,
        message: "Account created, but verification email could not be sent. Please request a new OTP.",
        email: user.email,
      });
    }

    return res.status(201).json({
      success: true,
      emailSent: true,
      message: "Registration successful. Check your email for OTP",
      email: user.email,
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again",
    });
  }
};
