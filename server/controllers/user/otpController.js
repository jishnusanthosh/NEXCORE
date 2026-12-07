
import User from "../../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const hashOTP = (otp) => {
  return crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(otp)
    .digest("hex");
};

export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Enter a valid email and 6-digit OTP",
      });
    }

    if (!process.env.OTP_SECRET || !process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Authentication configuration missing",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: "Email already verified",
      });
    }

    if (
      !user.otpHash ||
      !user.otpExpiresAt ||
      user.otpExpiresAt.getTime() < Date.now()
    ) {
      return res.status(400).json({
        message: "OTP expired. Please request a new OTP",
      });
    }

    const savedHash = Buffer.from(user.otpHash, "hex");
    const enteredHash = Buffer.from(hashOTP(String(otp)), "hex");

    const isValid =
      savedHash.length === enteredHash.length &&
      crypto.timingSafeEqual(savedHash, enteredHash);

    if (!isValid) {
      return res.status(400).json({
        message: "Incorrect OTP",
      });
    }

    user.isEmailVerified = true;
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpLastSentAt = null;

    await user.save();

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.log("Verification error:", error.message);

    return res.status(500).json({
      message: "Email verification failed",
    });
  }
};
