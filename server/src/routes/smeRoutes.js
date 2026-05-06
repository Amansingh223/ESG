import express from "express";
import mongoose from "mongoose";

import { SmeAssessment } from "../models/SmeAssessment.js";
import { inMemorySmeRecords } from "../seed.js";
import { scoreEsgReadiness } from "../services/predictionService.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      res.json(
        inMemorySmeRecords
          .filter((record) => record.tenantId === req.tenantId)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      );
      return;
    }

    const records = await SmeAssessment.find({ tenantId: req.tenantId }).sort({ createdAt: -1 }).limit(100);
    res.json(records);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const score = scoreEsgReadiness(req.body);
    if (mongoose.connection.readyState !== 1) {
      const record = {
        _id: `memory-${Date.now()}`,
        tenantId: req.tenantId,
        createdBy: req.user.sub,
        ...req.body,
        adoptionProbability: score.probability,
        adoptionLabel: score.label,
        recommendations: score.recommendations,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      inMemorySmeRecords.unshift(record);
      res.status(201).json(record);
      return;
    }

    const record = await SmeAssessment.create({
      ...req.body,
      tenantId: req.tenantId,
      createdBy: req.user.sub,
      adoptionProbability: score.probability,
      adoptionLabel: score.label,
      recommendations: score.recommendations
    });

    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
});

export default router;
