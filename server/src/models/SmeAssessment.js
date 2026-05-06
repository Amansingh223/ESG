import mongoose from "mongoose";

const smeAssessmentSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    tenantId: { type: String, required: true, index: true },
    createdBy: { type: String },
    sector: { type: String, required: true },
    region: { type: String, required: true },
    ownershipType: { type: String, required: true },
    employeeCount: { type: Number, required: true, min: 1 },
    annualRevenueMillion: { type: Number, required: true, min: 0 },
    yearsOperating: { type: Number, required: true, min: 0 },
    digitalMaturity: { type: Number, required: true, min: 1, max: 5 },
    leadershipCommitment: { type: Number, required: true, min: 1, max: 5 },
    regulatoryPressure: { type: Number, required: true, min: 1, max: 5 },
    customerPressure: { type: Number, required: true, min: 1, max: 5 },
    supplyChainPressure: { type: Number, required: true, min: 1, max: 5 },
    esgTrainingHours: { type: Number, default: 0, min: 0 },
    sustainabilityBudgetPercent: { type: Number, default: 0, min: 0 },
    renewableEnergyPercent: { type: Number, default: 0, min: 0, max: 100 },
    wasteRecyclingPercent: { type: Number, default: 0, min: 0, max: 100 },
    carbonTracking: { type: Boolean, default: false },
    sustainabilityCertification: { type: Boolean, default: false },
    accessToGreenFinance: { type: Boolean, default: false },
    adoptionProbability: { type: Number, min: 0, max: 1 },
    adoptionLabel: { type: String },
    recommendations: [{ type: String }]
  },
  { timestamps: true }
);

export const SmeAssessment = mongoose.model("SmeAssessment", smeAssessmentSchema);
