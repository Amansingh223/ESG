from __future__ import annotations

import json
import os
from pathlib import Path

import joblib
import pandas as pd
from generate_dataset import DATA_PATH, generate_sme_esg_dataset
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

try:
    from xgboost import XGBClassifier
except ModuleNotFoundError:
    XGBClassifier = None


BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(exist_ok=True)
MPL_CONFIG_DIR = BASE_DIR / ".matplotlib"
MPL_CONFIG_DIR.mkdir(exist_ok=True)
os.environ.setdefault("MPLCONFIGDIR", str(MPL_CONFIG_DIR))

import matplotlib.pyplot as plt

try:
    import shap
except ModuleNotFoundError:
    shap = None

TARGET = "esg_adopted"
DROP_COLUMNS = ["adoption_probability", TARGET]
CATEGORICAL_COLUMNS = ["sector", "region", "ownership_type"]
NUMERIC_COLUMNS = [
    "employee_count",
    "annual_revenue_million",
    "years_operating",
    "digital_maturity",
    "leadership_commitment",
    "regulatory_pressure",
    "customer_pressure",
    "supply_chain_pressure",
    "esg_training_hours",
    "sustainability_budget_percent",
    "renewable_energy_percent",
    "waste_recycling_percent",
    "carbon_tracking",
    "sustainability_certification",
    "access_to_green_finance",
]


def load_dataset() -> pd.DataFrame:
    if DATA_PATH.exists():
        return pd.read_csv(DATA_PATH)

    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    dataset = generate_sme_esg_dataset()
    dataset.to_csv(DATA_PATH, index=False)
    return dataset


def build_preprocessor() -> ColumnTransformer:
    return ColumnTransformer(
        transformers=[
            ("numeric", StandardScaler(), NUMERIC_COLUMNS),
            ("categorical", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_COLUMNS),
        ]
    )


def evaluate_model(name: str, model: Pipeline, x_test: pd.DataFrame, y_test: pd.Series) -> dict:
    predictions = model.predict(x_test)
    probabilities = model.predict_proba(x_test)[:, 1]

    return {
        "model": name,
        "accuracy": round(accuracy_score(y_test, predictions), 4),
        "precision": round(precision_score(y_test, predictions), 4),
        "recall": round(recall_score(y_test, predictions), 4),
        "f1": round(f1_score(y_test, predictions), 4),
        "roc_auc": round(roc_auc_score(y_test, probabilities), 4),
        "classification_report": classification_report(y_test, predictions, output_dict=True, zero_division=0),
    }


def save_feature_importance(model: Pipeline, title: str) -> None:
    preprocessor = model.named_steps["preprocessor"]
    classifier = model.named_steps["classifier"]
    feature_names = preprocessor.get_feature_names_out()
    importances = classifier.feature_importances_

    importance_frame = (
        pd.DataFrame({"feature": feature_names, "importance": importances})
        .sort_values("importance", ascending=False)
        .head(14)
    )

    plt.figure(figsize=(10, 6))
    plt.barh(importance_frame["feature"], importance_frame["importance"], color="#28736f")
    plt.gca().invert_yaxis()
    plt.title("Top ESG Adoption Model Features")
    plt.xlabel(title)
    plt.tight_layout()
    plt.savefig(MODEL_DIR / "feature_importance.png", dpi=160)
    plt.close()


def save_shap_summary(model: Pipeline, x_train: pd.DataFrame) -> None:
    if shap is None:
        print("SHAP is not installed. Install requirements.txt to generate shap_summary.png.")
        return

    preprocessor = model.named_steps["preprocessor"]
    classifier = model.named_steps["classifier"]
    transformed_train = preprocessor.transform(x_train)
    if hasattr(transformed_train, "toarray"):
        transformed_train = transformed_train.toarray()
    feature_names = preprocessor.get_feature_names_out()

    explainer = shap.TreeExplainer(classifier)
    shap_values = explainer.shap_values(transformed_train)

    plt.figure()
    shap.summary_plot(shap_values, transformed_train, feature_names=feature_names, show=False, max_display=16)
    plt.tight_layout()
    plt.savefig(MODEL_DIR / "shap_summary.png", dpi=160, bbox_inches="tight")
    plt.close()


def main() -> None:
    dataset = load_dataset()
    x = dataset.drop(columns=DROP_COLUMNS)
    y = dataset[TARGET]

    x_train, x_test, y_train, y_test = train_test_split(
        x,
        y,
        test_size=0.22,
        random_state=42,
        stratify=y,
    )

    random_forest = Pipeline(
        steps=[
            ("preprocessor", build_preprocessor()),
            ("classifier", RandomForestClassifier(n_estimators=260, random_state=42, class_weight="balanced")),
        ]
    )

    xgboost = None
    if XGBClassifier is not None:
        xgboost = Pipeline(
            steps=[
                ("preprocessor", build_preprocessor()),
                (
                    "classifier",
                    XGBClassifier(
                        n_estimators=220,
                        max_depth=4,
                        learning_rate=0.06,
                        subsample=0.88,
                        colsample_bytree=0.86,
                        eval_metric="logloss",
                        random_state=42,
                    ),
                ),
            ]
        )

    random_forest.fit(x_train, y_train)

    model_metrics = [evaluate_model("Random Forest", random_forest, x_test, y_test)]
    best_model = random_forest
    best_model_name = "Random Forest"

    if xgboost is not None:
        xgboost.fit(x_train, y_train)
        model_metrics.append(evaluate_model("XGBoost", xgboost, x_test, y_test))
        best_model = xgboost
        best_model_name = "XGBoost"
    else:
        print("XGBoost is not installed. Install requirements.txt to train the XGBoost model.")

    metrics = {
        "dataset_rows": int(len(dataset)),
        "target_rate": round(float(y.mean()), 4),
        "best_model": best_model_name,
        "models": model_metrics,
    }

    joblib.dump(random_forest, MODEL_DIR / "esg_random_forest_model.pkl")
    if xgboost is not None:
        joblib.dump(xgboost, MODEL_DIR / "esg_xgboost_model.pkl")
    joblib.dump(best_model, MODEL_DIR / "esg_best_model.pkl")
    save_feature_importance(best_model, f"{best_model_name} importance")
    save_shap_summary(best_model, x_train)

    with open(MODEL_DIR / "model_metrics.json", "w", encoding="utf-8") as file:
        json.dump(metrics, file, indent=2)

    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
