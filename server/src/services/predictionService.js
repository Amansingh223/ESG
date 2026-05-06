const weights = {
  employeeCount: 0.008,
  annualRevenueMillion: 0.025,
  yearsOperating: 0.09,
  digitalMaturity: 0.38,
  leadershipCommitment: 0.5,
  regulatoryPressure: 0.32,
  customerPressure: 0.27,
  supplyChainPressure: 0.22,
  esgTrainingHours: 0.028,
  sustainabilityBudgetPercent: 0.18,
  renewableEnergyPercent: 0.012,
  wasteRecyclingPercent: 0.01
};

const sectorEffect = {
  Technology: 0.45,
  Services: 0.22,
  Manufacturing: 0.18,
  Textiles: 0.08,
  Retail: -0.03,
  Agriculture: -0.12
};

const regionEffect = {
  Urban: 0.2,
  "Semi-urban": 0.06,
  Rural: -0.18
};

const ownershipEffect = {
  Private: 0.18,
  Cooperative: 0.11,
  Partnership: 0.04,
  "Family-owned": -0.08
};

function sigmoid(value) {
  return 1 / (1 + Math.exp(-value));
}

export function normalizeForPython(payload) {
  return {
    employee_count: Number(payload.employeeCount),
    annual_revenue_million: Number(payload.annualRevenueMillion),
    years_operating: Number(payload.yearsOperating),
    sector: payload.sector,
    region: payload.region,
    ownership_type: payload.ownershipType,
    digital_maturity: Number(payload.digitalMaturity),
    leadership_commitment: Number(payload.leadershipCommitment),
    regulatory_pressure: Number(payload.regulatoryPressure),
    customer_pressure: Number(payload.customerPressure),
    supply_chain_pressure: Number(payload.supplyChainPressure),
    esg_training_hours: Number(payload.esgTrainingHours),
    sustainability_budget_percent: Number(payload.sustainabilityBudgetPercent),
    renewable_energy_percent: Number(payload.renewableEnergyPercent),
    waste_recycling_percent: Number(payload.wasteRecyclingPercent),
    carbon_tracking: payload.carbonTracking ? 1 : 0,
    sustainability_certification: payload.sustainabilityCertification ? 1 : 0,
    access_to_green_finance: payload.accessToGreenFinance ? 1 : 0
  };
}

export function scoreEsgReadiness(payload) {
  const score =
    -8.0 +
    weights.employeeCount * Number(payload.employeeCount) +
    weights.annualRevenueMillion * Number(payload.annualRevenueMillion) +
    weights.yearsOperating * Math.log1p(Number(payload.yearsOperating)) +
    weights.digitalMaturity * Number(payload.digitalMaturity) +
    weights.leadershipCommitment * Number(payload.leadershipCommitment) +
    weights.regulatoryPressure * Number(payload.regulatoryPressure) +
    weights.customerPressure * Number(payload.customerPressure) +
    weights.supplyChainPressure * Number(payload.supplyChainPressure) +
    weights.esgTrainingHours * Number(payload.esgTrainingHours) +
    weights.sustainabilityBudgetPercent * Number(payload.sustainabilityBudgetPercent) +
    weights.renewableEnergyPercent * Number(payload.renewableEnergyPercent) +
    weights.wasteRecyclingPercent * Number(payload.wasteRecyclingPercent) +
    (payload.carbonTracking ? 0.48 : 0) +
    (payload.sustainabilityCertification ? 0.55 : 0) +
    (payload.accessToGreenFinance ? 0.46 : 0) +
    (sectorEffect[payload.sector] ?? 0) +
    (regionEffect[payload.region] ?? 0) +
    (ownershipEffect[payload.ownershipType] ?? 0);

  const probability = Number(sigmoid(score).toFixed(4));
  const recommendations = buildRecommendations(payload, probability);

  return {
    probability,
    prediction: probability >= 0.5 ? 1 : 0,
    label: probability >= 0.5 ? "Likely ESG adopter" : "Needs ESG adoption support",
    confidenceBand: probability >= 0.75 ? "High" : probability >= 0.5 ? "Moderate" : "Low",
    recommendations
  };
}

function buildRecommendations(payload, probability) {
  const actions = [];

  if (Number(payload.leadershipCommitment) < 4) {
    actions.push("Create executive-level ESG ownership with quarterly sustainability targets.");
  }

  if (Number(payload.digitalMaturity) < 4) {
    actions.push("Improve digital data capture for energy, waste, procurement, and compliance records.");
  }

  if (!payload.carbonTracking) {
    actions.push("Introduce basic carbon tracking before moving to advanced ESG reporting.");
  }

  if (Number(payload.sustainabilityBudgetPercent) < 2) {
    actions.push("Reserve a small sustainability budget for efficiency upgrades and training.");
  }

  if (!payload.accessToGreenFinance) {
    actions.push("Explore green finance schemes to reduce the cost of ESG adoption.");
  }

  if (probability >= 0.7) {
    actions.push("Prioritize certification and supplier disclosure to convert readiness into market advantage.");
  }

  return actions.slice(0, 4);
}
