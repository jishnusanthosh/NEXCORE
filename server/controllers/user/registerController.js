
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
        message: "Please fill all fields",
      });
    }

    if (name.trim().length < 3 || password.length < 8) {
      return res.status(400).json({
        message: "Name must have 3 characters and password 8 characters",
      });
    }

    if (!process.env.OTP_SECRET) {
      return res.status(500).json({
        message: "OTP configuration missing",
      });
    }

    const userEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: userEmail });

    if (existingUser) {
      return res.status(409).json({
        message: existingUser.isEmailVerified
          ? "Email already registered"
          : "Please verify your existing account",
      });
    }

    const otp = generateOTP();

    const user = await User.create({
      name: name.trim(),
      email: userEmail,
      password: await bcrypt.hash(password, 12),
      otpHash: hashOTP(otp),
      otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
      otpLastSentAt: new Date(),
      role: "user",
    });

    try {
      await sendVerificationEmail(user.email, otp);
    } catch (error) {
      await User.findByIdAndDelete(user._id);
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Registration successful. Check your email for OTP",
      email: user.email,
    });

  } catch (error) {
    console.log("Registration error:", error.message);

    return res.status(500).json({
      message: "Registration failed. Please try again",
    });
  }
};
