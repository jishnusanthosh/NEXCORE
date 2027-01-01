
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";

// ROUTES
import authRoutes from "./routes/authRoutes.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import pcBuilderRoutes from "./routes/pcBuilderRoutes.js";
import visitorRoutes from "./routes/visitorRoutes.js";

dotenv.config();

const app = express();

// CORS CONFIGURATION
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:4173",
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// STRIPE WEBHOOK RAW BODY
app.use(
  "/api/v1/orders/webhook",
  express.raw({ type: "application/json" })
);

// BODY PARSING
app.use(express.json());

// API ROUTES
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/admin/auth", adminAuthRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/addresses", addressRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/ai", chatRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);
app.use("/api/v1/banners", bannerRoutes);
app.use("/api/v1/pc-builder", pcBuilderRoutes);
app.use("/api/v1/visitors", visitorRoutes);

// STATIC UPLOADS
app.use("/uploads", express.static("uploads"));

// START SERVER
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`NEXCORE Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
