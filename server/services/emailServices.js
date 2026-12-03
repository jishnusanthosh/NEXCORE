
import { Resend } from "resend";

const sendVerificationEmail = async (email, otp) => {
  try {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      throw new Error("RESEND_API_KEY is missing from .env");
    }

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
      from: "NEXCORE <onboarding@resend.dev>",

      // Resend testing mode: recipient must be your account email
      to: "jishnusanthosh321@gmail.com",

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
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error("Resend error:", error.message);
    throw error;
  }
};

export default sendVerificationEmail;
