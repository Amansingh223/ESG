# Project Report

## Title

Toward Data-Driven Sustainability: Machine Learning Approaches to ESG Adoption in SMEs

## Problem Statement

Small and medium enterprises often face pressure to adopt environmental, social, and governance practices, but many lack structured data systems for deciding where to start. This project proposes a data-driven decision-support system that estimates ESG adoption readiness and explains the major factors that influence the prediction.

## Abstract

Environmental, Social, and Governance (ESG) practices have evolved from optional corporate responsibility measures to critical indicators of organizational resilience and sustainability. While large enterprises use advanced analytical systems to meet ESG requirements, small and medium enterprises (SMEs) often face adoption challenges caused by limited financial resources, lack of technical expertise, and the absence of standardized digital frameworks tailored to SME operations.

This project proposes a machine learning-based framework for automated ESG score prediction and risk classification for SMEs. The methodology follows a multi-stage pipeline using SME operational records and Global Reporting Initiative (GRI)-aligned indicators, followed by preprocessing and domain-specific feature engineering. Multiple algorithms, including Logistic Regression, Random Forest, Support Vector Machine (SVM), and XGBoost, are considered for model evaluation. Model optimization is designed around k-fold cross-validation and Grid Search-based hyperparameter tuning to improve robustness and generalization.

The expected analytical output includes ESG readiness scoring, low/medium/high risk classification, and model explainability using SHAP values. Explainable AI helps identify key ESG drivers such as carbon intensity, renewable energy use, waste recycling, leadership commitment, and workplace safety. Overall, the framework provides a scalable and cost-effective solution that helps SMEs move from subjective ESG reporting toward structured, data-driven sustainability assessment.

## Objectives

- Build a synthetic but realistic SME ESG dataset for experimentation.
- Train machine learning models for ESG score prediction and risk classification.
- Compare Logistic Regression, Random Forest, SVM, and XGBoost approaches.
- Apply k-fold cross-validation and Grid Search-based hyperparameter tuning.
- Use SHAP and feature-importance charts to improve explainability.
- Develop an Express API for prediction, analytics, and SME assessment storage.
- Develop a React single-page interface for dynamic ESG readiness assessment.
- Store SME assessment records in MongoDB for dashboard analytics.

## Methodology

The ML workflow uses Pandas and NumPy for data preparation, Scikit-learn for preprocessing, Logistic Regression, Random Forest, and SVM modeling, XGBoost for ensemble boosting, SHAP for explainability, and Matplotlib for output charts. The backend exposes REST endpoints for authentication, tenant-scoped assessments, predictions, model metrics, and summary analytics. The frontend consumes these endpoints to provide a visitor-facing project page, JWT login/signup, and a usable ESG decision-support dashboard.

## Key Input Features

- Employee count
- Annual revenue
- Years operating
- Sector
- Region
- Ownership type
- Digital maturity
- Leadership commitment
- Regulatory pressure
- Customer pressure
- Supply-chain pressure
- ESG training hours
- Sustainability budget
- Renewable energy usage
- Waste recycling rate
- Carbon tracking
- Sustainability certification
- Access to green finance
- Carbon intensity
- Workplace safety indicators

## Expected Output

The system returns an ESG adoption probability, readiness label, confidence band, low/medium/high risk interpretation, and targeted sustainability recommendations. It also provides tenant-level analytics by sector and model evaluation metrics.

## Future Enhancements

- Replace synthetic data with field survey data from SMEs.
- Serve the trained Python model through FastAPI or a model registry.
- Add user authentication and organization-level dashboards.
- Add longitudinal tracking for ESG progress over time.
- Expand prediction from binary adoption to maturity-level classification.
