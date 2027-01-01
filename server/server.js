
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

const PORT = process.env.PORT || 5000;
const API_URL = `http://localhost:${PORT}`;
const WEBHOOK_PATH = "/api/v1/orders/webhook";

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
  WEBHOOK_PATH,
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
  console.log("\n");
  console.log("==========================");
  console.log("NEXCORE BACKEND SERVER ");
  console.log("==========================");

  try {
    console.log("\n[1/4] Connecting to MongoDB Atlas...");

    await connectDB();

    console.log("[SUCCESS] MongoDB connection established.");

    console.log("\n[2/4] Starting Express API server...");

    const server = app.listen(PORT, () => {
      console.log("[SUCCESS] Express server is running.");

      console.log("\n[3/4] Application Configuration");
      console.log("-----------------------");
      console.log(` Environment       : Development`);
      console.log(` Backend URL       : ${API_URL}`);
      console.log(` Frontend URL      : ${process.env.CLIENT_URL || "Not configured"}`);
      console.log(` API Base URL      : ${API_URL}/api/v1`);
      console.log(` Uploads URL       : ${API_URL}/uploads`);

      console.log("\n[4/4] Stripe Webhook Configuration");
      console.log("-----------------------------");
      console.log(` Webhook Endpoint  : ${API_URL}${WEBHOOK_PATH}`);
      console.log(
        ` Webhook Secret    : ${
          process.env.STRIPE_WEBHOOK_SECRET
            ? "Configured"
            : "Missing"
        }`
      );

      console.log("\n======================");
      console.log(" NEXCORE SERVER READY                  ");
      console.log("=======================");
      console.log(" Status            : RUNNING");
      console.log(" Database          : CONNECTED");
      console.log(" API               : READY");
      console.log(" Stripe Webhook    : READY FOR EVENTS");
      console.log("========================\n");
    });

    server.on("error", (error) => {
      console.error("\n[SERVER ERROR]", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("\n[STARTUP FAILED]");
    console.error("Reason:", error.message);
    console.error("NEXCORE backend could not start.");
    process.exit(1);
  }
};

startServer();
