import { scoreEsgReadiness } from "./services/predictionService.js";
import { SmeAssessment } from "./models/SmeAssessment.js";
import { hashPassword } from "./services/passwordService.js";

const DEMO_TENANT_ID = "demo-tenant";

const seedRecords = [
  {
    companyName: "GreenWeave Textiles",
    sector: "Textiles",
    region: "Semi-urban",
    ownershipType: "Family-owned",
    employeeCount: 88,
    annualRevenueMillion: 18.5,
    yearsOperating: 14,
    digitalMaturity: 3,
    leadershipCommitment: 4,
    regulatoryPressure: 4,
    customerPressure: 5,
    supplyChainPressure: 4,
    esgTrainingHours: 18,
    sustainabilityBudgetPercent: 2.8,
    renewableEnergyPercent: 21,
    wasteRecyclingPercent: 46,
    carbonTracking: true,
    sustainabilityCertification: false,
    accessToGreenFinance: true
  },
  {
    companyName: "UrbanCart Retail",
    sector: "Retail",
    region: "Urban",
    ownershipType: "Private",
    employeeCount: 54,
    annualRevenueMillion: 12.2,
    yearsOperating: 7,
    digitalMaturity: 4,
    leadershipCommitment: 3,
    regulatoryPressure: 3,
    customerPressure: 4,
    supplyChainPressure: 3,
    esgTrainingHours: 10,
    sustainabilityBudgetPercent: 1.4,
    renewableEnergyPercent: 8,
    wasteRecyclingPercent: 38,
    carbonTracking: false,
    sustainabilityCertification: false,
    accessToGreenFinance: false
  },
  {
    companyName: "PrecisionParts Manufacturing",
    sector: "Manufacturing",
    region: "Urban",
    ownershipType: "Private",
    employeeCount: 176,
    annualRevenueMillion: 42,
    yearsOperating: 21,
    digitalMaturity: 5,
    leadershipCommitment: 5,
    regulatoryPressure: 5,
    customerPressure: 4,
    supplyChainPressure: 5,
    esgTrainingHours: 31,
    sustainabilityBudgetPercent: 4.2,
    renewableEnergyPercent: 32,
    wasteRecyclingPercent: 61,
    carbonTracking: true,
    sustainabilityCertification: true,
    accessToGreenFinance: true
  }
];

export function buildDemoRecords() {
  return seedRecords.map((record, index) => {
    const score = scoreEsgReadiness(record);
    return {
      _id: `demo-${index + 1}`,
      tenantId: DEMO_TENANT_ID,
      createdBy: "demo-user",
      ...record,
      adoptionProbability: score.probability,
      adoptionLabel: score.label,
      recommendations: score.recommendations,
      createdAt: new Date(Date.now() - index * 86400000).toISOString()
    };
  });
}

export const inMemorySmeRecords = buildDemoRecords();
export const inMemoryUsers = [
  {
    _id: "demo-user",
    name: "Demo Analyst",
    email: "demo@esg.local",
    passwordHash: hashPassword("password123"),
    tenantId: DEMO_TENANT_ID,
    tenantName: "Demo Sustainability Lab",
    role: "owner"
  }
];

export function findMemoryUserByEmail(email) {
  return inMemoryUsers.find((user) => user.email === email.toLowerCase());
}

export function createMemoryUser({ name, email, password, tenantName }) {
  const tenantId = `tenant-${Date.now()}`;
  const user = {
    _id: `user-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    tenantId,
    tenantName,
    role: "owner"
  };
  inMemoryUsers.push(user);
  return user;
}

export function getMemoryUserProfile(userId) {
  const user = inMemoryUsers.find((item) => item._id === userId);
  if (!user) return null;

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    tenantId: user.tenantId,
    tenantName: user.tenantName
  };
}

export async function seedSmesIfEmpty() {
  const count = await SmeAssessment.countDocuments();
  if (count > 0) return;

  await SmeAssessment.insertMany(buildDemoRecords().map(({ _id, ...record }) => record));
}
