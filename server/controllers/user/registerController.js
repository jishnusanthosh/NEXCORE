
import User from "../../models/User.js";
import PendingRegistration from "../../models/PendingRegistration.js";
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

    // VALIDATE INPUT
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    if (name.trim().length < 3 || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 3 characters and password at least 8 characters",
      });
    }

    if (!process.env.OTP_SECRET) {
      return res.status(500).json({
        success: false,
        message: "OTP configuration missing",
      });
    }

    const userEmail = email.trim().toLowerCase();

    // CHECK WHETHER USER ALREADY EXISTS
    const existingUser = await User.findOne({ email: userEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: existingUser.isEmailVerified
          ? "Email already registered. Please login."
          : "An account with this email already exists. Please contact support.",
      });
    }

    // GENERATE OTP
    const otp = generateOTP();
    const now = new Date();

    const otpExpiresAt = new Date(
      now.getTime() + 5 * 60 * 1000
    );

    // HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 12);

    // SAVE PENDING REGISTRATION
    await PendingRegistration.findOneAndUpdate(
      { email: userEmail },
      {
        $set: {
          name: name.trim(),
          email: userEmail,
          password: hashedPassword,
          otpHash: hashOTP(otp),
          otpExpiresAt,
          otpLastSentAt: now,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // SEND VERIFICATION EMAIL
    try {
      await sendVerificationEmail(userEmail, otp);
    } catch (emailError) {
      console.error(
        "Registration email failed:",
        emailError.message
      );

      await PendingRegistration.deleteOne({
        email: userEmail,
      });

      return res.status(500).json({
        success: false,
        emailSent: false,
        message:
          "Unable to send verification email. Please try registering again.",
      });
    }

    return res.status(200).json({
      success: true,
      emailSent: true,
      message:
        "Registration started successfully. Please verify your email using the OTP.",
      email: userEmail,
      resendAvailableIn: 60,
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};
