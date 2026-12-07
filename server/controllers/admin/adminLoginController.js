
import jwt from "jsonwebtoken";

export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminJwtSecret = process.env.ADMIN_JWT_SECRET;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    if (!adminEmail || !adminPassword || !adminJwtSecret) {
      return res.status(500).json({
        success: false,
        message: "Admin configuration is missing",
      });
    }

    const isEmailValid =
      username.trim().toLowerCase() === adminEmail.toLowerCase();

    if (!isEmailValid || password !== adminPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials",
      });
    }

    const token = jwt.sign(
      { role: "admin", email: adminEmail },
      adminJwtSecret,
      { expiresIn: "8h" }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        email: adminEmail,
        role: "admin",
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Admin login failed",
    });
  }
};
