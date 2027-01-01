
import User from "../../models/User.js";
import PendingRegistration from "../../models/PendingRegistration.js";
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

    if (!email?.trim() || !/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email and 6-digit OTP",
      });
    }

    if (!process.env.OTP_SECRET) {
      return res.status(500).json({
        success: false,
        message: "OTP configuration missing",
      });
    }

    const userEmail = email.trim().toLowerCase();

    // FIND PENDING REGISTRATION
    const pendingUser = await PendingRegistration.findOne({
      email: userEmail,
    });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: "Registration not found. Please register again.",
      });
    }

    // CHECK OTP EXPIRY
    if (
      !pendingUser.otpExpiresAt ||
      pendingUser.otpExpiresAt.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP.",
      });
    }

    // VERIFY OTP
    const savedHash = Buffer.from(pendingUser.otpHash, "hex");
    const enteredHash = Buffer.from(hashOTP(String(otp)), "hex");

    const isValid =
      savedHash.length === enteredHash.length &&
      crypto.timingSafeEqual(savedHash, enteredHash);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP",
      });
    }

    // CHECK EXISTING USER
    const existingUser = await User.findOne({
      email: userEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please login.",
      });
    }

    // CREATE USER AFTER SUCCESSFUL OTP VERIFICATION
    const user = await User.create({
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password,
      role: "user",
      isEmailVerified: true,
      otpHash: null,
      otpExpiresAt: null,
      otpLastSentAt: null,
    });

    // DELETE PENDING REGISTRATION
    await PendingRegistration.deleteOne({
      _id: pendingUser._id,
    });

    return res.status(200).json({
      success: true,
      message:
        "Your email has been verified and your NEXCORE account is ready. You can now log in.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Verification error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Email verification failed. Please try again.",
    });
  }
};
