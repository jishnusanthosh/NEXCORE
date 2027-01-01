
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  let decoded;

  // VERIFY JWT TOKEN
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Please login to access this resource",
      });
    }

    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token. Please login again",
    });
  }

  // CHECK CURRENT USER STATUS IN DATABASE
  try {
    const user = await User.findById(decoded.userId).select(
      "_id role isBlocked"
    );

    if (!user) {
      return res.status(401).json({
        message: "User account not found. Please login again.",
      });
    }

    // CHECK WHETHER USER IS BLOCKED
    if (user.isBlocked === true) {
      return res.status(403).json({
        success: false,
        blocked: true,
        message:
          "Your account has been blocked by the administrator. Please contact our support team for assistance.",
      });
    }

    req.user = decoded;

    next();
  } catch (error) {
    console.error("AUTHENTICATION ERROR:", error);

    return res.status(500).json({
      message: "Unable to verify your account. Please try again.",
    });
  }
};

export default protect;
