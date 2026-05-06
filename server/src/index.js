import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";

import analyticsRoutes from "./routes/analyticsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import modelRoutes from "./routes/modelRoutes.js";
import predictionRoutes from "./routes/predictionRoutes.js";
import smeRoutes from "./routes/smeRoutes.js";
import { requireAuth } from "./middleware/authMiddleware.js";
import { seedSmesIfEmpty } from "./seed.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = [
  process.env.CLIENT_ORIGIN,
  "http://localhost:5173",
  "http://127.0.0.1:5173"
].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    service: "SME ESG Adoption API"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/smes", requireAuth, smeRoutes);
app.use("/api/analytics", requireAuth, analyticsRoutes);
app.use("/api/model", modelRoutes);
app.use("/api/predict", requireAuth, predictionRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: "The ESG API could not complete the request.",
    detail: error.message
  });
});

async function start() {
  let databaseStatus = "disconnected";

  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/esg_sme_adoption", {
      serverSelectionTimeoutMS: 2500
    });
    await seedSmesIfEmpty();
    databaseStatus = "connected";
  } catch (error) {
    console.warn(`MongoDB unavailable; API will use in-memory demo data. ${error.message}`);
  }

  app.listen(port, () => {
    console.log(`ESG API running on http://localhost:${port} with database ${databaseStatus}`);
  });
}

start();
