
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

// 1. Configure CORS before registering routes
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 2. Read JSON request data
app.use(express.json());

// 3. Register API routes
app.use("/api/v1/auth", authRoutes);

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log("========== SERVER STATUS ==========");
      console.log("✅ RIGFORGE Server: Running");
      console.log(`🌐 Local URL: http://localhost:${PORT}`);
      console.log(`🔌 Port: ${PORT}`);
      console.log(`⚙️ Environment: ${process.env.NODE_ENV || "development"}`);
      console.log("===================================\n");
    });
  } catch (error) {
    console.error("❌ Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
