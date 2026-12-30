import express from "express";
import cors from "cors";
import { pool } from "./config/db.js";
import { UPLOADS_DIR } from "./middleware/upload.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import chcRoutes from "./routes/chc.js";
import equipmentRoutes from "./routes/equipment.js";
import rentalRoutes from "./routes/rentals.js";
import reviewRoutes from "./routes/reviews.js";
import uploadRoutes from "./routes/upload.js";

const app = express();
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "hasiru_db (MariaDB)" });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chc", chcRoutes);
app.use("/api/equipment", equipmentRoutes);
app.use("/api/rentals", rentalRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/upload", uploadRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

// Central error handler
app.use((err, _req, res, _next) => {
  console.error("API error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

export default app;
