
import PendingRegistration from "../../models/PendingRegistration.js";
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

export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    if (!process.env.OTP_SECRET) {
      return res.status(500).json({
        success: false,
        message: "OTP configuration missing",
      });
    }

    const userEmail = email.trim().toLowerCase();

    const pendingUser = await PendingRegistration.findOne({
      email: userEmail,
    });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: "Registration not found. Please register again.",
      });
    }

    // CHECK 60-SECOND RESEND COOLDOWN
    const now = Date.now();

    const elapsedSeconds = Math.floor(
      (now - pendingUser.otpLastSentAt.getTime()) / 1000
    );

    const remainingSeconds = 60 - elapsedSeconds;

    if (remainingSeconds > 0) {
      return res.status(429).json({
        success: false,
        message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
        resendAvailableIn: remainingSeconds,
      });
    }

    // GENERATE NEW OTP
    const otp = generateOTP();

    pendingUser.otpHash = hashOTP(otp);
    pendingUser.otpExpiresAt = new Date(now + 5 * 60 * 1000);
    pendingUser.otpLastSentAt = new Date(now);

    await pendingUser.save();

    // SEND NEW OTP
    try {
      await sendVerificationEmail(userEmail, otp);
    } catch (emailError) {
      console.error("Resend OTP email error:", emailError.message);

      await PendingRegistration.deleteOne({
        _id: pendingUser._id,
      });

      return res.status(500).json({
        success: false,
        message: "Unable to send OTP. Please register again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "A new verification OTP has been sent to your email.",
      resendAvailableIn: 60,
    });
  } catch (error) {
    console.error("Resend OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP. Please try again.",
    });
  }
};
