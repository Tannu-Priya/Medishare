import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./database/connection.js";

// Routes imports
import authRoutes from "./routes/authRoutes.js";
import medicineRoutes from "./routes/medicineRoutes.js";
import transferRoutes from "./routes/transferRoutes.js";
import { seedDatabase } from "./utils/seed.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes Mount
app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/transfers", transferRoutes);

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
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
  });
};

startServer();
