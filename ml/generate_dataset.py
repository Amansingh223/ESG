from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd


DATA_DIR = Path(__file__).resolve().parent / "data"
DATA_PATH = DATA_DIR / "sme_esg_dataset.csv"


def sigmoid(value: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-value))


def generate_sme_esg_dataset(rows: int = 1200, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    sectors = np.array(["Manufacturing", "Retail", "Services", "Agriculture", "Technology", "Textiles"])
    regions = np.array(["Urban", "Semi-urban", "Rural"])
    ownership = np.array(["Family-owned", "Private", "Partnership", "Cooperative"])

    employee_count = rng.integers(8, 260, rows)
    annual_revenue_million = np.round(rng.lognormal(mean=3.0, sigma=0.65, size=rows), 2)
    years_operating = rng.integers(1, 35, rows)
    sector = rng.choice(sectors, rows, p=[0.24, 0.2, 0.22, 0.12, 0.12, 0.1])
    region = rng.choice(regions, rows, p=[0.48, 0.34, 0.18])
    ownership_type = rng.choice(ownership, rows, p=[0.4, 0.34, 0.18, 0.08])

    digital_maturity = rng.integers(1, 6, rows)
    leadership_commitment = rng.integers(1, 6, rows)
    regulatory_pressure = rng.integers(1, 6, rows)
    customer_pressure = rng.integers(1, 6, rows)
    supply_chain_pressure = rng.integers(1, 6, rows)
    esg_training_hours = np.round(rng.gamma(shape=2.3, scale=6.5, size=rows), 1)
    sustainability_budget_percent = np.round(rng.beta(2.2, 9.0, rows) * 12, 2)
    renewable_energy_percent = np.round(rng.beta(1.7, 5.6, rows) * 100, 1)
    waste_recycling_percent = np.round(rng.beta(2.0, 4.0, rows) * 100, 1)
    carbon_tracking = rng.binomial(1, 0.32, rows)
    sustainability_certification = rng.binomial(1, 0.22, rows)
    access_to_green_finance = rng.binomial(1, 0.28, rows)

    sector_effect = pd.Series(sector).map(
        {
            "Technology": 0.45,
            "Services": 0.22,
            "Manufacturing": 0.18,
            "Textiles": 0.08,
            "Retail": -0.03,
            "Agriculture": -0.12,
        }
    ).to_numpy()

    region_effect = pd.Series(region).map({"Urban": 0.2, "Semi-urban": 0.06, "Rural": -0.18}).to_numpy()
    ownership_effect = pd.Series(ownership_type).map(
        {"Private": 0.18, "Cooperative": 0.11, "Partnership": 0.04, "Family-owned": -0.08}
    ).to_numpy()

    score = (
        -8.0
        + 0.008 * employee_count
        + 0.025 * annual_revenue_million
        + 0.12 * np.log1p(years_operating)
        + 0.38 * digital_maturity
        + 0.5 * leadership_commitment
        + 0.32 * regulatory_pressure
        + 0.27 * customer_pressure
        + 0.22 * supply_chain_pressure
        + 0.028 * esg_training_hours
        + 0.18 * sustainability_budget_percent
        + 0.012 * renewable_energy_percent
        + 0.01 * waste_recycling_percent
        + 0.48 * carbon_tracking
        + 0.55 * sustainability_certification
        + 0.46 * access_to_green_finance
        + sector_effect
        + region_effect
        + ownership_effect
        + rng.normal(0, 0.75, rows)
    )

    adoption_probability = sigmoid(score)
    esg_adopted = rng.binomial(1, adoption_probability)

    return pd.DataFrame(
        {
            "employee_count": employee_count,
            "annual_revenue_million": annual_revenue_million,
            "years_operating": years_operating,
            "sector": sector,
            "region": region,
            "ownership_type": ownership_type,
            "digital_maturity": digital_maturity,
            "leadership_commitment": leadership_commitment,
            "regulatory_pressure": regulatory_pressure,
            "customer_pressure": customer_pressure,
            "supply_chain_pressure": supply_chain_pressure,
            "esg_training_hours": esg_training_hours,
            "sustainability_budget_percent": sustainability_budget_percent,
            "renewable_energy_percent": renewable_energy_percent,
            "waste_recycling_percent": waste_recycling_percent,
            "carbon_tracking": carbon_tracking,
            "sustainability_certification": sustainability_certification,
            "access_to_green_finance": access_to_green_finance,
            "adoption_probability": np.round(adoption_probability, 3),
            "esg_adopted": esg_adopted,
        }
    )


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    dataset = generate_sme_esg_dataset()
    dataset.to_csv(DATA_PATH, index=False)
    print(f"Generated {len(dataset)} rows at {DATA_PATH}")


if __name__ == "__main__":
    main()
