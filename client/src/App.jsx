import {
  Activity,
  BarChart3,
  Building2,
  CheckCircle2,
  Cpu,
  Database,
  Leaf,
  LineChart,
  LockKeyhole,
  LogOut,
  Mail,
  Save,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
  Users
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { api, setAuthToken } from "./services/api.js";

const initialForm = {
  companyName: "New SME Assessment",
  sector: "Manufacturing",
  region: "Urban",
  ownershipType: "Private",
  employeeCount: 95,
  annualRevenueMillion: 22,
  yearsOperating: 11,
  digitalMaturity: 3,
  leadershipCommitment: 4,
  regulatoryPressure: 4,
  customerPressure: 4,
  supplyChainPressure: 3,
  esgTrainingHours: 16,
  sustainabilityBudgetPercent: 2.5,
  renewableEnergyPercent: 18,
  wasteRecyclingPercent: 42,
  carbonTracking: true,
  sustainabilityCertification: false,
  accessToGreenFinance: true
};

const options = {
  sector: ["Manufacturing", "Retail", "Services", "Agriculture", "Technology", "Textiles"],
  region: ["Urban", "Semi-urban", "Rural"],
  ownershipType: ["Family-owned", "Private", "Partnership", "Cooperative"]
};

const pageData = {
  assessments: {
    eyebrow: "Assessment markets",
    title: "SME ESG assessment engine",
    description:
      "Structured ESG assessments for small and medium enterprises using operational data, GRI-aligned indicators, and readiness scoring.",
    metrics: [
      ["18", "ESG input indicators"],
      ["3", "Risk levels"],
      ["100%", "Tenant data isolation"]
    ],
    cards: [
      ["Readiness scoring", "Predict ESG adoption probability from SME financial, operational, environmental, and governance signals."],
      ["Risk classification", "Classify each SME into low, medium, or high-risk groups for sustainability planning."],
      ["Portfolio analytics", "Track sector-level readiness, recent assessments, and organization-specific SME records."]
    ]
  },
  live: {
    eyebrow: "Live model console",
    title: "Live ESG prediction and risk signals",
    description:
      "Monitor the current project model assumptions, demo portfolio health, target accuracy, and high-risk SME segment share.",
    metrics: [
      ["92%", "XGBoost target accuracy"],
      ["89%", "Random Forest benchmark"],
      ["28%", "High-risk test segment"]
    ],
    cards: [
      ["Model leaderboard", "Logistic Regression, SVM, Random Forest, and XGBoost are compared for reliable ESG classification."],
      ["Explainable drivers", "SHAP-ready analysis highlights carbon intensity, workplace safety, finance access, and leadership commitment."],
      ["Decision alerts", "Risk labels and recommendations help SMEs move from reporting to measurable action."]
    ]
  },
  trust: {
    eyebrow: "Trust layer",
    title: "Secure multi-tenant ESG workspace",
    description:
      "The system uses JWT authentication and tenant-level filtering so every organization works inside its own private ESG assessment space.",
    metrics: [
      ["JWT", "Authentication"],
      ["Tenant", "Scoped records"],
      ["MongoDB", "Persistent storage"]
    ],
    cards: [
      ["Tenant isolation", "Every saved SME assessment is linked to a tenant ID and filtered before dashboard analytics are returned."],
      ["Protected APIs", "Prediction, analytics, and SME records require a bearer token for authenticated access."],
      ["Demo fallback", "If MongoDB is unavailable, the app still runs with tenant-aware in-memory demo data."]
    ]
  },
  research: {
    eyebrow: "Research pipeline",
    title: "Machine learning methodology for ESG adoption",
    description:
      "A research-ready pipeline built around preprocessing, feature engineering, model comparison, hyperparameter tuning, and explainability.",
    metrics: [
      ["4", "Model families"],
      ["K-fold", "Validation plan"],
      ["SHAP", "Explainability"]
    ],
    cards: [
      ["Feature engineering", "Inputs include digital maturity, leadership commitment, customer pressure, recycling, renewable energy, and finance access."],
      ["Optimization", "Grid Search and k-fold validation are planned for robust model selection and generalization."],
      ["XAI reporting", "SHAP summaries explain which ESG factors drive readiness and risk classification."]
    ]
  }
};

const categoryData = {
  Trending: ["Trending ESG Signals", "High-impact readiness signals across the SME portfolio.", [["Carbon intensity", "High impact"], ["Leadership commitment", "Strong driver"], ["Green finance", "Adoption enabler"]]],
  Carbon: ["Carbon Intelligence", "Track carbon measurement, renewable energy, and emissions-readiness signals.", [["Carbon tracking", "Required"], ["Renewable energy", "Target 30%+"], ["Emission reporting", "GRI aligned"]]],
  Safety: ["Workplace Safety", "Social-risk inputs for employee safety, training, and compliance maturity.", [["Training hours", "Higher is better"], ["Safety incidents", "Risk driver"], ["Compliance culture", "Governance link"]]],
  Governance: ["Governance Controls", "Leadership, ownership, certification, and accountability signals.", [["Leadership score", "Key predictor"], ["Certification", "Trust marker"], ["Audit readiness", "Governance proof"]]],
  Energy: ["Energy Transition", "Renewable energy, efficiency investment, and operating maturity.", [["Renewable usage", "Energy signal"], ["Budget share", "Investment signal"], ["Efficiency upgrades", "Action item"]]],
  Waste: ["Waste Circularity", "Waste recycling and resource efficiency signals for SMEs.", [["Recycling rate", "Current input"], ["Process waste", "Risk factor"], ["Supplier reuse", "Improvement area"]]],
  Finance: ["Sustainable Finance", "Access to green finance and budget capacity for ESG adoption.", [["Green finance", "Adoption enabler"], ["Budget percent", "Capacity signal"], ["Revenue scale", "Investment context"]]],
  GRI: ["GRI Indicator Mapping", "Global Reporting Initiative-aligned structure for SME ESG assessment.", [["Environmental", "Energy, carbon, waste"], ["Social", "Safety, training"], ["Governance", "Leadership, certification"]]],
  Companies: ["SME Company Portfolio", "Tenant-scoped company assessments and sector-level ESG readiness.", [["Manufacturing", "Energy sensitive"], ["Retail", "Customer pressure"], ["Technology", "Digital maturity"]]],
  Risk: ["Risk Classification", "Low, medium, and high ESG risk segments for decision support.", [["Low risk", "Strong controls"], ["Medium risk", "Partial gaps"], ["High risk", "Action required"]]],
  "Tech & Science": ["Technical System", "React, Express, MongoDB, Python ML, XGBoost, SHAP, and Matplotlib.", [["Frontend", "React SPA"], ["Backend", "Express API"], ["ML", "Python pipeline"]]]
};

const esgSidebar = [
  ["All ESG Signals", 1907],
  ["Carbon & Energy", 218],
  ["Workplace Safety", 174],
  ["Governance Controls", 389],
  ["Waste Circularity", 73],
  ["Green Finance", 55],
  ["Supply Chain", 102],
  ["GRI Disclosure", 91],
  ["Digital Maturity", 126],
  ["Certification", 64],
  ["SME Risk Alerts", 46]
];

const esgMarkets = [
  {
    tag: "ENVIRONMENT",
    title: "Will this SME reach an ESG score above 80 this quarter?",
    subtitle: "Manufacturing portfolio | GRI 302, 305, 306",
    volume: "$733,083 assessment volume",
    confidence: "84%",
    drivers: [
      ["Carbon tracking", 92, "green"],
      ["Renewable energy use", 67, "blue"],
      ["Waste recycling", 58, "amber"]
    ],
    risk: "Low to medium risk"
  },
  {
    tag: "SOCIAL",
    title: "Is workplace safety strong enough to reduce ESG risk?",
    subtitle: "Textiles and services portfolio | GRI 403, 404",
    volume: "$421,900 assessment volume",
    confidence: "68%",
    drivers: [
      ["Training hours", 71, "green"],
      ["Safety process maturity", 52, "amber"],
      ["Employee policy coverage", 64, "blue"]
    ],
    risk: "Medium risk"
  },
  {
    tag: "GOVERNANCE",
    title: "Will leadership commitment convert into formal ESG adoption?",
    subtitle: "Private and family-owned SMEs | GRI 2, 3",
    volume: "$298,440 assessment volume",
    confidence: "76%",
    drivers: [
      ["Leadership commitment", 86, "green"],
      ["Certification status", 49, "amber"],
      ["Audit readiness", 61, "blue"]
    ],
    risk: "Medium improvement gap"
  }
];

const terminalDetails = {
  "All ESG Signals": {
    title: "Complete SME ESG signal library",
    body: "This view combines environmental, social, governance, financial, and operational indicators into one scoring pipeline. It is designed for SMEs that do not have expensive enterprise ESG reporting systems.",
    points: ["18 model-ready input fields", "GRI-aligned indicator structure", "Low, medium, and high-risk classification"]
  },
  "Carbon & Energy": {
    title: "Carbon and energy readiness",
    body: "Carbon tracking, renewable energy use, energy efficiency investment, and emissions documentation are treated as high-value environmental predictors.",
    points: ["Carbon tracking improves model confidence", "Renewable energy percentage lowers risk", "Energy budget signals adoption capacity"]
  },
  "Workplace Safety": {
    title: "Social and workplace safety signals",
    body: "The social pillar measures safety maturity, ESG training exposure, employee policy readiness, and compliance culture.",
    points: ["Training hours improve readiness", "Safety documentation supports lower risk", "Workforce practices connect ESG with resilience"]
  },
  "Governance Controls": {
    title: "Governance and leadership strength",
    body: "Governance controls represent leadership commitment, certification status, audit readiness, ownership structure, and accountability maturity.",
    points: ["Leadership commitment is a strong adoption driver", "Certification improves trust", "Audit readiness reduces ESG reporting risk"]
  },
  "Waste Circularity": {
    title: "Waste and circularity performance",
    body: "Waste recycling percentage and resource efficiency indicate whether an SME has moved beyond basic compliance toward circular operating practices.",
    points: ["Recycling rate improves environmental score", "Waste tracking supports GRI reporting", "Circularity actions reduce operational risk"]
  },
  "Green Finance": {
    title: "Sustainable finance access",
    body: "Green finance access and sustainability budget percentage show whether an SME can fund energy upgrades, training, certification, and reporting systems.",
    points: ["Finance access accelerates ESG adoption", "Budget percentage measures capacity", "Funding gaps increase implementation risk"]
  },
  "Supply Chain": {
    title: "Supply chain pressure and disclosure",
    body: "Customer and supply-chain pressure are important because SMEs often adopt ESG practices when buyers, vendors, or regulators require better disclosure.",
    points: ["Customer pressure increases adoption probability", "Supplier requirements create compliance urgency", "Disclosure readiness improves market access"]
  },
  "GRI Disclosure": {
    title: "GRI-aligned reporting framework",
    body: "The project organizes indicators around environmental, social, and governance reporting logic inspired by Global Reporting Initiative disclosure patterns.",
    points: ["Environmental: energy, carbon, waste", "Social: safety, training, workforce practices", "Governance: leadership, certification, auditability"]
  },
  "Digital Maturity": {
    title: "Digital maturity as ESG infrastructure",
    body: "SMEs with better digital systems can capture, maintain, and report ESG data more reliably than firms using manual or fragmented records.",
    points: ["Digital records reduce reporting gaps", "Data capture improves model quality", "Automation supports repeat assessments"]
  },
  Certification: {
    title: "Certification and external credibility",
    body: "Certification status indicates whether ESG practices are formalized, documented, and externally credible.",
    points: ["Certification improves governance confidence", "External validation lowers trust risk", "Documentation supports audits"]
  },
  "SME Risk Alerts": {
    title: "High-risk SME alerts",
    body: "Risk alerts highlight organizations that need immediate sustainability support across environmental, social, or governance indicators.",
    points: ["High carbon intensity", "Low training and safety maturity", "Weak finance or governance readiness"]
  },
  "Score Models (860)": {
    title: "ESG score model details",
    body: "The scoring system estimates a readiness index from 0 to 100 and maps it to adoption probability and risk classification.",
    points: ["XGBoost target accuracy: 92%", "Random Forest benchmark: 89%", "Score bands: Low, Medium, High risk"]
  },
  "Risk Classes": {
    title: "Risk classification logic",
    body: "SMEs are grouped into low, medium, and high-risk categories so decision-makers can prioritize the right intervention.",
    points: ["Low risk: strong controls", "Medium risk: partial adoption gaps", "High risk: urgent support required"]
  },
  "GRI Indicators": {
    title: "GRI indicator mapping",
    body: "The interface converts raw SME operational data into reporting-friendly ESG indicator groups.",
    points: ["GRI 302: Energy", "GRI 305: Emissions", "GRI 403: Occupational health and safety"]
  },
  "XAI Drivers": {
    title: "Explainable AI drivers",
    body: "SHAP-style explanations identify which variables are pushing an SME toward higher or lower ESG readiness.",
    points: ["Carbon intensity", "Workplace safety", "Leadership commitment", "Green finance access"]
  },
  "Tenant Records": {
    title: "Tenant-secured records",
    body: "Each organization works inside a private tenant workspace. API responses are filtered by tenant ID and protected by JWT.",
    points: ["JWT authentication", "Tenant-scoped SME records", "MongoDB persistence with demo fallback"]
  },
  Recommendations: {
    title: "Recommendation engine",
    body: "Recommendations convert model output into practical ESG actions for SME owners and sustainability analysts.",
    points: ["Improve digital ESG data capture", "Reserve sustainability budget", "Start carbon tracking", "Explore green finance"]
  },
  Trending: {
    title: "Trending ESG intelligence",
    body: "Trending highlights the most decision-relevant ESG patterns across SME portfolios, including high-impact indicators, readiness blockers, and rising sustainability themes.",
    points: ["Carbon intensity remains a top driver", "Workplace safety affects social score", "Green finance access accelerates adoption"]
  },
  ENVIRONMENT: {
    title: "Environmental market detail",
    body: "This market estimates whether environmental improvements such as carbon tracking, renewable energy use, and waste practices are strong enough to lift the SME ESG score above target thresholds.",
    points: ["GRI 302 Energy", "GRI 305 Emissions", "GRI 306 Waste"]
  },
  SOCIAL: {
    title: "Social market detail",
    body: "This view focuses on workforce safety, training, and policy maturity to understand how social readiness changes overall ESG classification.",
    points: ["GRI 403 Occupational safety", "GRI 404 Training and education", "Social maturity influences medium-risk outcomes"]
  },
  GOVERNANCE: {
    title: "Governance market detail",
    body: "Governance readiness measures whether leadership, certification, audit preparation, and documentation are strong enough to support sustainable adoption.",
    points: ["Leadership commitment", "Certification status", "Audit and compliance readiness"]
  }
};

function Stat({ icon: Icon, label, value, accent }) {
  return (
    <section className="stat">
      <div className="statIcon" style={{ color: accent }}>
        <Icon size={22} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function InfoPage({ data }) {
  return (
    <section className="infoPage">
      <div className="infoHero">
        <p className="eyebrow">{data.eyebrow}</p>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
        <div className="heroMetrics">
          {data.metrics.map(([value, label]) => (
            <div key={`${value}-${label}`}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="infoCards">
        {data.cards.map(([title, body]) => (
          <div key={title}>
            <Sparkles size={26} />
            <strong>{title}</strong>
            <span>{body}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function CategoryPage({ category }) {
  const [title, description, rows] = categoryData[category] || categoryData.Trending;
  return (
    <section className="infoPage">
      <div className="infoHero">
        <p className="eyebrow">ESG category</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="categoryBoard">
        {rows.map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function VisitorHome({ setPage }) {
  const [selectedDetail, setSelectedDetail] = useState("All ESG Signals");
  const [riskView, setRiskView] = useState("Low Risk");
  const detail = terminalDetails[selectedDetail] || terminalDetails["All ESG Signals"];
  const riskText =
    riskView === "Low Risk"
      ? "Low-risk SMEs have strong leadership commitment, better digital maturity, documented ESG practices, and higher probability of successful adoption."
      : "High-risk SMEs usually show weak carbon tracking, low safety maturity, limited finance access, and governance documentation gaps.";

  return (
    <>
      <section className="terminalLayout">
        <aside className="esgSidebar">
          <div className="sidebarTitle">
            <span>ESG Markets</span>
            <strong>1,907</strong>
          </div>
          {esgSidebar.map(([label, count], index) => (
            <button
              className={selectedDetail === label ? "activeSideItem" : ""}
              key={label}
              type="button"
              onClick={() => setSelectedDetail(label)}
            >
              <span>{label}</span>
              <strong>{count}</strong>
            </button>
          ))}
        </aside>

        <section className="marketFeed">
          <div className="feedHeader">
            <div>
              <p className="eyebrow">Professional ESG intelligence</p>
              <h1>SME ESG score prediction markets</h1>
              <p>
                A dense decision interface for predicting ESG adoption, classifying SME risk, comparing ML
                models, and explaining sustainability drivers.
              </p>
            </div>
            <button className="filterPill" type="button" onClick={() => setSelectedDetail("Trending")}>
              Trending
            </button>
          </div>

          <div className="quickTabs">
            {["Score Models (860)", "Risk Classes", "GRI Indicators", "XAI Drivers", "Tenant Records", "Recommendations"].map((item) => (
              <button
                className={selectedDetail === item ? "activeQuickTab" : ""}
                key={item}
                type="button"
                onClick={() => setSelectedDetail(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <section className="detailConsole">
            <div>
              <p className="eyebrow">Selected detail</p>
              <h2>{detail.title}</h2>
              <p>{detail.body}</p>
            </div>
            <div className="detailPoints">
              {detail.points.map((point) => (
                <span key={point}>{point}</span>
              ))}
            </div>
          </section>

          {esgMarkets.map((market) => (
            <article className="marketCard" key={market.title} onClick={() => setSelectedDetail(market.tag)} role="button" tabIndex={0}>
              <div className="marketCardTop">
                <div className="marketBadge">{market.tag.slice(0, 3)}</div>
                <div>
                  <span>{market.tag}</span>
                  <h2>{market.title}</h2>
                  <small>{market.subtitle}</small>
                </div>
                <strong>{market.risk}</strong>
              </div>
              <div className="driverList">
                {market.drivers.map(([label, value, tone]) => (
                  <div className="driverRow" key={label}>
                    <span>{label}</span>
                    <div className="driverTrack">
                      <div className={tone} style={{ width: `${value}%` }} />
                    </div>
                    <strong>{value}%</strong>
                  </div>
                ))}
              </div>
              <div className="marketFooter">
                <span>{market.volume}</span>
                <strong>{market.confidence} model confidence</strong>
              </div>
            </article>
          ))}
        </section>

        <aside className="decisionPanel">
          <div className="scorePanelHeader">
            <div className="marketBadge large">ESG</div>
            <div>
              <span>SME ESG Score</span>
              <strong>Score 84 / 100</strong>
            </div>
          </div>
          <div className="scoreMeter">
            <div>
              <span>Risk class</span>
              <strong>Medium</strong>
            </div>
          </div>
          <div className="buySellTabs">
            <button
              className={riskView === "Low Risk" ? "activeRiskButton" : ""}
              type="button"
              onClick={() => setRiskView("Low Risk")}
            >
              Low Risk
            </button>
            <button
              className={riskView === "High Risk" ? "activeRiskButton danger" : ""}
              type="button"
              onClick={() => setRiskView("High Risk")}
            >
              High Risk
            </button>
          </div>
          <div className="scoreExplanation">
            <strong>{riskView} explanation</strong>
            <p>{riskText}</p>
          </div>
          <div className="amountBox">
            <span>Top model</span>
            <strong>XGBoost 92%</strong>
            <small>Optimized using k-fold validation and Grid Search planning.</small>
          </div>
          <div className="actionList">
            <p><CheckCircle2 size={16} /> Improve carbon tracking and renewable energy disclosure.</p>
            <p><CheckCircle2 size={16} /> Increase workplace safety training and documentation.</p>
            <p><CheckCircle2 size={16} /> Build governance evidence through certification and audits.</p>
          </div>
          <button className="signupWide" type="button" onClick={() => setPage("signup")}>
            Sign up to assess SMEs
          </button>
        </aside>
      </section>

      <section className="aboutBand">
        <div className="platformPanel">
          <p className="eyebrow">Platform workflow</p>
          <h2>Assess, classify, explain, and improve SME sustainability performance</h2>
          <div className="workflowList">
            <div>
              <span>01</span>
              <strong>Collect SME indicators</strong>
              <small>Operational, environmental, social, governance, and GRI-aligned inputs.</small>
            </div>
            <div>
              <span>02</span>
              <strong>Predict ESG readiness</strong>
              <small>ML model scoring with tenant-secured records and portfolio analytics.</small>
            </div>
            <div>
              <span>03</span>
              <strong>Explain risk drivers</strong>
              <small>SHAP-ready insights for carbon, safety, finance, waste, and leadership factors.</small>
            </div>
          </div>
        </div>
        <div className="capabilityGrid">
          <div>
            <Cpu size={28} />
            <strong>ML pipeline</strong>
            <span>Logistic Regression, Random Forest, SVM, and XGBoost comparison.</span>
          </div>
          <div>
            <LineChart size={28} />
            <strong>XAI insights</strong>
            <span>SHAP-ready interpretation for carbon intensity, safety, energy, and finance.</span>
          </div>
          <div>
            <LockKeyhole size={28} />
            <strong>Tenant isolation</strong>
            <span>JWT-secured organization workspaces for private SME records.</span>
          </div>
          <div>
            <Sparkles size={28} />
            <strong>Decision support</strong>
            <span>Clear recommendations for sustainability planning and ESG adoption.</span>
          </div>
        </div>
      </section>

      <section className="insightStrip">
        <div>
          <p className="eyebrow">Model intelligence</p>
          <h2>Built for SME ESG decision-making</h2>
        </div>
        <div className="stripCards">
          <div>
            <strong>Low risk</strong>
            <span>Strong readiness and ESG controls.</span>
          </div>
          <div>
            <strong>Medium risk</strong>
            <span>Partial ESG adoption with improvement gaps.</span>
          </div>
          <div>
            <strong>High risk</strong>
            <span>Priority action required across key indicators.</span>
          </div>
        </div>
      </section>
    </>
  );
}

function ContactPage() {
  return (
    <section className="visitorHero contactSection">
      <div className="heroCopy">
        <p className="eyebrow">Contact</p>
        <h1>Build better ESG decisions with a secure analytics platform</h1>
        <p>
          Use this system for academic demonstration, SME sustainability consulting, or internal ESG readiness
          assessment. The backend supports JWT authentication, tenant-level data separation, model metrics,
          and ESG risk prediction workflows.
        </p>
      </div>
      <div className="contactPanel">
        <Mail size={34} />
        <strong>Project contact</strong>
        <span>esg-sme-project@example.com</span>
        <span>Department of data-driven sustainability research</span>
      </div>
    </section>
  );
}

function AuthPage({ mode, onAuth, setPage }) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({
    name: "",
    tenantName: "",
    email: isSignup ? "" : "demo@esg.local",
    password: isSignup ? "" : "password123"
  });
  const [message, setMessage] = useState(isSignup ? "Create an organization tenant." : "Demo login is prefilled.");

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setMessage(isSignup ? "Creating tenant..." : "Signing in...");
    try {
      const result = isSignup ? await api.signup(form) : await api.login(form);
      setAuthToken(result.token);
      onAuth(result.user);
      setMessage("Authenticated");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="authWrap">
      <form className="panel authPanel" onSubmit={submit}>
        <p className="eyebrow">{isSignup ? "Signup" : "Login"}</p>
        <h1>{isSignup ? "Create your tenant" : "Welcome back"}</h1>
        <p className="muted">{message}</p>

        {isSignup && (
          <>
            <Field label="Full name">
              <input value={form.name} onChange={(event) => update("name", event.target.value)} />
            </Field>
            <Field label="Organization / Tenant name">
              <input value={form.tenantName} onChange={(event) => update("tenantName", event.target.value)} />
            </Field>
          </>
        )}

        <Field label="Email">
          <input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} />
        </Field>
        <Field label="Password">
          <input type="password" value={form.password} onChange={(event) => update("password", event.target.value)} />
        </Field>

        <button className="primaryButton" type="submit">
          <Shield size={18} />
          {isSignup ? "Create Account" : "Login"}
        </button>
        <button className="textButton" type="button" onClick={() => setPage(isSignup ? "login" : "signup")}>
          {isSignup ? "Already have an account? Login" : "Need a tenant? Sign up"}
        </button>
      </form>
    </section>
  );
}

function Dashboard({ user, onLogout }) {
  const [form, setForm] = useState(initialForm);
  const [summary, setSummary] = useState(null);
  const [smes, setSmes] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [status, setStatus] = useState("Ready");

  async function loadDashboard() {
    try {
      const [summaryData, smeData, metricsData] = await Promise.all([
        api.getSummary(),
        api.getSmes(),
        api.getModelMetrics()
      ]);
      setSummary(summaryData);
      setSmes(smeData);
      setMetrics(metricsData);
      setStatus("Tenant dashboard loaded");
    } catch (error) {
      setStatus(error.message);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const bestModel = useMemo(() => {
    if (!metrics?.models?.length) return null;
    return [...metrics.models].sort((a, b) => b.roc_auc - a.roc_auc)[0];
  }, [metrics]);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handlePredict(event) {
    event.preventDefault();
    setStatus("Scoring ESG readiness...");
    try {
      const result = await api.predict(form);
      setPrediction(result);
      setStatus("Prediction complete");
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function handleSave() {
    setStatus("Saving assessment...");
    try {
      const record = await api.saveAssessment(form);
      setSmes((current) => [record, ...current]);
      await loadDashboard();
      setStatus("Assessment saved");
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <>
      <header className="topbar">
        <div>
          <p className="eyebrow">{user.tenantName}</p>
          <h1>SME ESG Adoption Intelligence</h1>
          <p className="dashboardLead">Tenant-secured ESG scoring, portfolio analytics, and explainable risk signals.</p>
        </div>
        <div className="statusGroup">
          <div className="statusPill">
            <Activity size={16} />
            {status}
          </div>
          <button className="secondaryButton compact" type="button" onClick={onLogout}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <section className="statsGrid">
        <Stat icon={Building2} label="Tenant SMEs" value={summary?.total ?? "--"} accent="#28736f" />
        <Stat icon={Leaf} label="Adoption Rate" value={summary ? `${Math.round(summary.adoptionRate * 100)}%` : "--"} accent="#5f7f2f" />
        <Stat icon={TrendingUp} label="Avg Readiness" value={summary ? `${Math.round(summary.averageProbability * 100)}%` : "--"} accent="#a15c28" />
        <Stat icon={Database} label="Best Model AUC" value={bestModel?.roc_auc ?? "--"} accent="#5a65a8" />
      </section>

      <section className="workspace">
        <form className="panel assessmentPanel" onSubmit={handlePredict}>
          <div className="panelHeader">
            <div>
              <p className="eyebrow">Tenant assessment input</p>
              <h2>Predict ESG Adoption</h2>
            </div>
            <button className="iconButton" type="button" onClick={handleSave} title="Save assessment">
              <Save size={18} />
            </button>
          </div>

          <div className="formGrid">
            <Field label="Company name">
              <input value={form.companyName} onChange={(event) => updateField("companyName", event.target.value)} />
            </Field>
            <Field label="Sector">
              <select value={form.sector} onChange={(event) => updateField("sector", event.target.value)}>
                {options.sector.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="Region">
              <select value={form.region} onChange={(event) => updateField("region", event.target.value)}>
                {options.region.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="Ownership">
              <select value={form.ownershipType} onChange={(event) => updateField("ownershipType", event.target.value)}>
                {options.ownershipType.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="sliderGrid">
            {[
              ["employeeCount", "Employees", 1, 300],
              ["annualRevenueMillion", "Revenue, million", 1, 80],
              ["yearsOperating", "Years operating", 1, 40],
              ["digitalMaturity", "Digital maturity", 1, 5],
              ["leadershipCommitment", "Leadership commitment", 1, 5],
              ["regulatoryPressure", "Regulatory pressure", 1, 5],
              ["customerPressure", "Customer pressure", 1, 5],
              ["supplyChainPressure", "Supply chain pressure", 1, 5],
              ["esgTrainingHours", "ESG training hours", 0, 80],
              ["sustainabilityBudgetPercent", "Sustainability budget %", 0, 12],
              ["renewableEnergyPercent", "Renewable energy %", 0, 100],
              ["wasteRecyclingPercent", "Waste recycling %", 0, 100]
            ].map(([name, label, min, max]) => (
              <Field key={name} label={`${label}: ${form[name]}`}>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={name.includes("Percent") || name.includes("Revenue") ? "0.1" : "1"}
                  value={form[name]}
                  onChange={(event) => updateField(name, Number(event.target.value))}
                />
              </Field>
            ))}
          </div>

          <div className="toggleRow">
            {[
              ["carbonTracking", "Carbon tracking"],
              ["sustainabilityCertification", "Certification"],
              ["accessToGreenFinance", "Green finance"]
            ].map(([name, label]) => (
              <label className="toggle" key={name}>
                <input
                  type="checkbox"
                  checked={form[name]}
                  onChange={(event) => updateField(name, event.target.checked)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <button className="primaryButton" type="submit">
            <BarChart3 size={18} />
            Score Readiness
          </button>
        </form>

        <aside className="insights">
          <section className="panel resultPanel">
            <p className="eyebrow">Prediction output</p>
            <h2>{prediction?.label ?? "Awaiting assessment"}</h2>
            <div className="gauge">
              <div style={{ width: `${Math.round((prediction?.probability ?? 0) * 100)}%` }} />
            </div>
            <strong className="probability">{prediction ? `${Math.round(prediction.probability * 100)}%` : "--"}</strong>
            <span className="muted">Adoption probability</span>
            <div className="recommendations">
              {(prediction?.recommendations ?? ["Run a readiness score to generate tenant-specific ESG actions."]).map((item) => (
                <p key={item}>
                  <CheckCircle2 size={16} />
                  {item}
                </p>
              ))}
            </div>
          </section>

          <section className="panel">
            <p className="eyebrow">Model comparison</p>
            <h2>Evaluation</h2>
            <div className="metricList">
              {(metrics?.models ?? []).map((model) => (
                <div className="metricItem" key={model.model}>
                  <span>{model.model}</span>
                  <strong>AUC {model.roc_auc}</strong>
                  <small>F1 {model.f1} | Accuracy {model.accuracy}</small>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </section>

      <section className="lowerGrid">
        <section className="panel">
          <p className="eyebrow">Tenant analytics</p>
          <h2>Average Readiness By Sector</h2>
          <div className="barList">
            {(summary?.sectors ?? []).map((item) => (
              <div className="barRow" key={item.sector}>
                <span>{item.sector}</span>
                <div className="barTrack">
                  <div style={{ width: `${item.averageProbability * 100}%` }} />
                </div>
                <strong>{Math.round(item.averageProbability * 100)}%</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <p className="eyebrow">Tenant records</p>
          <h2>SME Portfolio</h2>
          <div className="table">
            {smes.slice(0, 8).map((record) => (
              <div className="tableRow" key={record._id}>
                <span>{record.companyName}</span>
                <small>{record.sector}</small>
                <strong>{Math.round(record.adoptionProbability * 100)}%</strong>
              </div>
            ))}
          </div>
        </section>
      </section>
    </>
  );
}

function App() {
  const [page, setPage] = useState("home");
  const [category, setCategory] = useState("Trending");
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("esgUser");
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("esgUser", JSON.stringify(user));
    } else {
      localStorage.removeItem("esgUser");
    }
  }, [user]);

  function handleLogout() {
    setAuthToken("");
    setUser(null);
    setPage("home");
  }

  function handleAuth(nextUser) {
    setUser(nextUser);
    setPage("dashboard");
  }

  return (
    <main className="app">
      <nav className="siteNav">
        <div className="primaryNav">
          <button className="brandButton" type="button" onClick={() => setPage(user ? "dashboard" : "home")}>
            SustainIQ
          </button>
        <div className="mainNavLinks">
            <button type="button" onClick={() => setPage("assessments")}>
              Assessments
            </button>
            <button type="button" onClick={() => setPage("live")}>
              Live <span>92</span>
            </button>
            <button type="button" onClick={() => setPage("trust")}>
              Trust
            </button>
            <button type="button" onClick={() => setPage("research")}>
              Research
            </button>
          </div>
          <div className="navSearch">
            <Search size={20} />
            <input aria-label="Search" placeholder="Search ESG indicators, SMEs, risk..." />
          </div>
          <div className="authButtons">
            {!user && (
              <>
                <button className="loginPill" type="button" onClick={() => setPage("login")}>
                  Log in
                </button>
                <button className="signupPill" type="button" onClick={() => setPage("signup")}>
                  Sign up
                </button>
              </>
            )}
            {user && (
              <button className="loginPill" type="button" onClick={handleLogout}>
                Logout
              </button>
            )}
          </div>
        </div>
        <div className="marketNav">
          {["Trending", "Carbon", "Safety", "Governance", "Energy", "Waste", "Finance", "GRI", "Companies", "Risk", "Tech & Science"].map((item) => (
            <button
              className={category === item && page === "category" ? "activeCategory" : ""}
              key={item}
              type="button"
              onClick={() => {
                setCategory(item);
                setPage("category");
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </nav>

      {user && page === "dashboard" && <Dashboard user={user} onLogout={handleLogout} />}
      {!user && page === "home" && <VisitorHome setPage={setPage} />}
      {page === "contact" && <ContactPage />}
      {pageData[page] && <InfoPage data={pageData[page]} />}
      {page === "category" && <CategoryPage category={category} />}
      {!user && page === "login" && <AuthPage mode="login" onAuth={handleAuth} setPage={setPage} />}
      {!user && page === "signup" && <AuthPage mode="signup" onAuth={handleAuth} setPage={setPage} />}
      {user && page === "home" && <Dashboard user={user} onLogout={handleLogout} />}
    </main>
  );
}

export default App;
