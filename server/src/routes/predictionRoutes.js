import express from "express";

import { scoreEsgReadiness } from "../services/predictionService.js";

const router = express.Router();

router.post("/", (req, res) => {
  const result = scoreEsgReadiness(req.body);
  res.json(result);
});

export default router;

