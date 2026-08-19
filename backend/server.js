import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./database/connection.js";

// Routes imports
import authRoutes from "./routes/authRoutes.js";
import medicineRoutes from "./routes/medicineRoutes.js";
import transferRoutes from "./routes/transferRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { seedDatabase } from "./utils/seed.js";
import { initCronJobs } from "./utils/cron.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes Mount
app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/transfers", transferRoutes);
app.use("/api/admin", adminRoutes);

// Seed API endpoint for easy data generation
app.post("/api/seed", async (req, res) => {
  try {
    const success = await seedDatabase();
    if (success) {
      res.json({ success: true, message: "Database seeded successfully" });
    } else {
      res.status(500).json({ success: false, message: "Database seeding failed" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  initCronJobs();

  const server = http.createServer(app);

  // Initialize Socket.IO
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  // Lazy import socket handlers to avoid circular deps
  try {
    const { initSocket } = await import("./socket.js");
    initSocket(io);
    app.set("io", io);
  } catch (err) {
    console.error("Failed to initialize socket handlers:", err.message);
  }

  const maxRetries = 10;
  let currentPort = Number(PORT);

  const tryListen = (retriesLeft) => {
    server.listen(currentPort)
      .on("listening", () => {
        console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${currentPort}`);
      })
      .on("error", (err) => {
        if (err && err.code === 'EADDRINUSE' && retriesLeft > 0) {
          console.warn(`Port ${currentPort} in use, trying port ${currentPort + 1}...`);
          currentPort += 1;
          tryListen(retriesLeft - 1);
        } else {
          console.error('Failed to start server:', err && err.message ? err.message : err);
          process.exit(1);
        }
      });
  };

  tryListen(maxRetries);
};

startServer();
