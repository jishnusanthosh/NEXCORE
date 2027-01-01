
import nodemailer from "nodemailer";

const sendVerificationEmail = async (email, otp) => {
  try {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      throw new Error("Gmail SMTP credentials are missing from .env");
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    const mailOptions = {
      from: `"NEXCORE" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: "Verify Your NEXCORE Account",

      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 30px; background: #111827; color: #ffffff; border-radius: 10px;">

          <h1 style="color: #3B82F6; text-align: center;">
            NEXCORE
          </h1>

          <h2 style="text-align: center;">
            Email Verification
          </h2>

          <p>Thank you for registering with NEXCORE.</p>

          <p>Your verification OTP is:</p>

          <h1 style="text-align: center; letter-spacing: 8px; color: #3B82F6;">
            ${otp}
          </h1>

          <p>This OTP expires in 5 minutes.</p>

          <p style="color: #9CA3AF; font-size: 12px;">
            If you did not create this account, please ignore this email.
          </p>

        </div>
      `,
    };

    const result = await transporter.sendMail(mailOptions);

    console.log("Verification email sent:", result.messageId);

    return result;
  } catch (error) {
    console.error("Gmail SMTP error:", error.message);
    throw error;
  }
};

export default sendVerificationEmail;
