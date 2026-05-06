from __future__ import annotations

import json
import sys
from pathlib import Path

import joblib
import pandas as pd


MODEL_DIR = Path(__file__).resolve().parent / "models"
MODEL_PATHS = [
    MODEL_DIR / "esg_xgboost_model.pkl",
    MODEL_DIR / "esg_best_model.pkl",
    MODEL_DIR / "esg_random_forest_model.pkl",
]


def predict(payload: dict) -> dict:
    model_path = next((path for path in MODEL_PATHS if path.exists()), None)
    if model_path is None:
        raise FileNotFoundError(f"Model not found in {MODEL_DIR}. Run train_model.py first.")

    model = joblib.load(model_path)
    frame = pd.DataFrame([payload])
    probability = float(model.predict_proba(frame)[0][1])
    prediction = int(probability >= 0.5)

    return {
        "probability": round(probability, 4),
        "prediction": prediction,
        "label": "Likely ESG adopter" if prediction else "Needs ESG adoption support",
    }


def main() -> None:
    payload = json.loads(sys.stdin.read())
    print(json.dumps(predict(payload)))


if __name__ == "__main__":
    main()
