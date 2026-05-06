import express from "express";
import mongoose from "mongoose";

import { SmeAssessment } from "../models/SmeAssessment.js";
import { inMemorySmeRecords } from "../seed.js";

const router = express.Router();

router.get("/summary", async (req, res, next) => {
  try {
    const records =
      mongoose.connection.readyState === 1
        ? await SmeAssessment.find({ tenantId: req.tenantId })
        : inMemorySmeRecords.filter((record) => record.tenantId === req.tenantId);
    const total = records.length;
    const adoptionRate = total
      ? records.filter((record) => record.adoptionProbability >= 0.5).length / total
      : 0;
    const averageProbability = total
      ? records.reduce((sum, record) => sum + record.adoptionProbability, 0) / total
      : 0;

    const sectorMap = records.reduce((acc, record) => {
      acc[record.sector] = acc[record.sector] || { sector: record.sector, count: 0, probabilitySum: 0 };
      acc[record.sector].count += 1;
      acc[record.sector].probabilitySum += record.adoptionProbability;
      return acc;
    }, {});

    const sectors = Object.values(sectorMap).map((item) => ({
      sector: item.sector,
      count: item.count,
      averageProbability: Number((item.probabilitySum / item.count).toFixed(3))
    }));

    res.json({
      total,
      adoptionRate: Number(adoptionRate.toFixed(3)),
      averageProbability: Number(averageProbability.toFixed(3)),
      sectors
    });
  } catch (error) {
    next(error);
  }
});

export default router;
