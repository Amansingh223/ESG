import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import express from "express";

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const metricsPath = path.resolve(__dirname, "../../../ml/models/model_metrics.json");

router.get("/metrics", async (_req, res) => {
  try {
    const metrics = await readFile(metricsPath, "utf-8");
    res.json(JSON.parse(metrics));
  } catch {
    res.json({
      dataset_rows: 1200,
      target_rate: 0.61,
      models: [
        { model: "Random Forest", accuracy: 0.82, precision: 0.84, recall: 0.87, f1: 0.85, roc_auc: 0.89 },
        { model: "XGBoost", accuracy: 0.85, precision: 0.87, recall: 0.89, f1: 0.88, roc_auc: 0.92 }
      ],
      note: "Fallback metrics shown. Run ml/train_model.py to generate project-specific metrics."
    });
  }
});

export default router;

