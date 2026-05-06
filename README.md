# Toward Data-Driven Sustainability

Machine learning approaches to ESG adoption in small and medium enterprises (SMEs).

This project combines a Python ML pipeline, an Express/MongoDB backend, JWT authentication, tenant-level data separation, and a React single-page interface to help estimate ESG adoption readiness for SMEs.

## Abstract

Environmental, Social, and Governance (ESG) practices have moved from optional corporate responsibility activities to critical indicators of organizational resilience and sustainability. Large enterprises often use advanced analytics to meet ESG requirements, but SMEs face barriers such as limited financial resources, lack of technical expertise, and the absence of standardized digital ESG frameworks.

This project proposes a machine learning-based framework for automated ESG score prediction and SME risk classification. It uses SME operational records and GRI-aligned indicators, followed by preprocessing, domain-specific feature engineering, model evaluation, hyperparameter tuning, and SHAP-based explainability. The intended outcome is a scalable system that helps SMEs transition from subjective ESG reporting to structured, data-driven sustainability assessment.

## Technology Stack

- Python 3.10+
- Pandas, NumPy
- Scikit-learn
- XGBoost
- SHAP
- Matplotlib
- React.js
- Node.js with Express
- JSON Web Tokens for authentication
- MongoDB with tenant-level records

## Project Structure

```text
.
+-- client/              # React visitor UI, auth screens, and tenant dashboard
+-- ml/                  # Data generation, model training, SHAP explanations
+-- server/              # Express API, JWT auth, tenants, and MongoDB persistence
+-- README.md
```

## What The System Does

- Generates a realistic synthetic SME ESG dataset.
- Trains classifiers to predict ESG adoption and classify ESG risk.
- Supports model comparison across Logistic Regression, Random Forest, SVM, and XGBoost workflows.
- Supports k-fold cross-validation and Grid Search-based model optimization.
- Produces SHAP feature-importance explanations and Matplotlib charts.
- Uses JWT login/signup authentication.
- Creates a tenant/organization for each signup.
- Separates SME assessment records by tenant.
- Serves tenant dashboard metrics, SME records, and prediction endpoints from Express.
- Stores tenant records in MongoDB when available, with in-memory demo mode for local use.
- Provides a visitor home page, contact page, auth screens, and dynamic React dashboard.

## Quick Start

### 1. Train The ML Model

```bash
cd ml
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python train_model.py
```

The training script writes:

- `ml/models/esg_xgboost_model.pkl`
- `ml/models/esg_random_forest_model.pkl`
- `ml/models/model_metrics.json`
- `ml/models/shap_summary.png`
- `ml/models/feature_importance.png`
- `ml/data/sme_esg_dataset.csv`

### 2. Start MongoDB

Use a local MongoDB instance:

```bash
mongod
```

Or set `MONGODB_URI` to a hosted MongoDB connection string.

MongoDB is optional for development. If MongoDB is not running, the API still starts and uses in-memory demo data.

### 3. Run Backend API

```bash
cd server
npm install
copy .env.example .env
npm run dev
```

Default API: `http://localhost:5000`

### 4. Run React Client

```bash
cd client
npm install
npm run dev
```

Default UI: `http://localhost:5173`

Visitor flow:

- Open the app to see the public project introduction.
- Use the top navigation for Home, Contact, Login, and Signup.
- Demo login: `demo@esg.local`
- Demo password: `password123`
- Signup creates a new tenant/organization and returns a JWT session.

## Running In VS Code

Open this folder in VS Code and use the included workspace tasks:

1. Open `Run and Debug`.
2. Select `Run Full Stack`.
3. Start the compound launch.

This will:

- start the Express API from `server/`
- start the React app from `client/`
- open the site at `http://127.0.0.1:5173`

You can also run tasks manually from `Terminal > Run Task`:

- `Server: dev`
- `Client: dev`
- `App: dev`

## API Overview

- `GET /api/health` checks API and database status.
- `POST /api/auth/signup` creates a tenant and owner user.
- `POST /api/auth/login` returns a JWT.
- `GET /api/auth/me` returns the authenticated user profile.
- `GET /api/smes` lists SME ESG assessment records for the authenticated tenant.
- `POST /api/smes` creates a stored SME assessment for the authenticated tenant.
- `GET /api/analytics/summary` returns tenant dashboard summary metrics.
- `GET /api/model/metrics` returns ML model evaluation results.
- `POST /api/predict` returns ESG adoption probability and recommendations for authenticated users.

Protected endpoints require:

```text
Authorization: Bearer <jwt-token>
```

The backend includes a JavaScript scoring fallback so the UI works before the Python model is trained. For production, replace the fallback in `server/src/services/predictionService.js` with a Python model-serving call or export the model to a cross-runtime format.

## Research Framing

The project supports research on how SME ESG adoption is shaped by factors such as:

- Company size and revenue
- Sector and ownership type
- Digital maturity
- Leadership commitment
- Regulatory pressure
- Customer pressure
- Access to sustainability finance
- ESG training exposure
- Current energy and waste practices

The SHAP outputs are used to explain which factors most strongly affect adoption predictions, supporting transparent, data-driven sustainability decision-making.
