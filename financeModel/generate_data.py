"""Generate a synthetic training set of monthly financial profiles.

The target, ``recommended_discretionary``, is a sustainable monthly budget for
non-essential spending. It follows a simple, explainable policy so the model
has a real relationship to learn:

  1. Start from disposable income: income - essentials - minimum debt payments.
  2. Allow a share of it depending on risk appetite (30-50%).
  3. Adjust for goals (saving for a house means spending less), a thin
     emergency fund, credit score and retirement.
  4. Add noise so the data is not perfectly deterministic.

Run with a fixed seed so builds are reproducible.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import pandas as pd

from features import CATEGORIES

RISK_SHARE = {"low": 0.30, "medium": 0.40, "high": 0.50}
GOAL_ADJUSTMENT = {"buy house": -0.10, "retirement": -0.05, "invest more": -0.05, "travel": 0.05}


def generate(num_records: int, seed: int) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    for _ in range(num_records):
        age = int(rng.integers(18, 76))

        if age < 23:
            education = rng.choice(["in school", "high school"])
            employment = rng.choice(["part-time", "unemployed", "full-time"], p=[0.5, 0.2, 0.3])
            income = rng.uniform(0, 2500)
        elif age < 36:
            education = rng.choice(["high school", "bachelor's", "master's"], p=[0.2, 0.55, 0.25])
            employment = rng.choice(["full-time", "self-employed", "part-time", "unemployed"], p=[0.7, 0.15, 0.1, 0.05])
            income = rng.uniform(1500, 6000)
        elif age < 65:
            education = rng.choice(["high school", "bachelor's", "master's", "phd"], p=[0.2, 0.4, 0.3, 0.1])
            employment = rng.choice(["full-time", "self-employed", "part-time", "unemployed"], p=[0.7, 0.18, 0.07, 0.05])
            income = rng.uniform(2500, 12000)
        else:
            education = rng.choice(["high school", "bachelor's", "master's", "phd"], p=[0.3, 0.35, 0.25, 0.1])
            employment = rng.choice(["retired", "part-time", "self-employed"], p=[0.8, 0.1, 0.1])
            income = rng.uniform(800, 5000)

        if employment == "unemployed":
            income *= 0.2
        elif employment == "part-time":
            income *= 0.6

        essentials = max(300.0, income * rng.uniform(0.3, 0.75))
        savings = rng.uniform(0, 6) * max(income, 500) * (1 + age / 40)
        credit_usage = rng.uniform(0, 8000)
        loan_balance = rng.uniform(0, 1500 * max(age - 17, 1))
        investments = rng.uniform(0, 4) * savings
        credit_score = int(np.clip(rng.normal(650 + (age - 18) * 2, 80), 300, 850))
        risk = rng.choice(CATEGORIES["risk_appetite"])
        goal = rng.choice(CATEGORIES["long_term_goals"])

        debt_payments = 0.03 * credit_usage + 0.01 * loan_balance
        disposable = max(0.0, income - essentials - debt_payments)

        share = RISK_SHARE[risk] + GOAL_ADJUSTMENT[goal]
        if savings < 3 * essentials:
            share -= 0.10
        share += (credit_score - 575) / 275 * 0.05
        if employment == "retired":
            share += 0.05
        share = float(np.clip(share, 0.05, 0.70))

        recommended = disposable * share * rng.normal(1.0, 0.08)

        rows.append({
            "income": round(income, 2),
            "savings": round(savings, 2),
            "credit_usage": round(credit_usage, 2),
            "loan_balance": round(loan_balance, 2),
            "investment_portfolio": round(investments, 2),
            "monthly_essentials": round(essentials, 2),
            "age": age,
            "credit_score": credit_score,
            "risk_appetite": risk,
            "employment_status": employment,
            "education_level": education,
            "long_term_goals": goal,
            "recommended_discretionary": round(max(0.0, recommended), 2),
        })
    return pd.DataFrame(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--records", type=int, default=20_000)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--output", type=Path, default=Path("data/financial_data.csv"))
    args = parser.parse_args()

    args.output.parent.mkdir(parents=True, exist_ok=True)
    generate(args.records, args.seed).to_csv(args.output, index=False)
    print(f"Wrote {args.records} records to {args.output}")


if __name__ == "__main__":
    main()
