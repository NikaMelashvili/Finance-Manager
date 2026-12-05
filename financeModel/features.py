"""Input validation and feature engineering, shared by training and serving.

Keeping this in one place guarantees the model sees exactly the same features
at prediction time as it did during training.
"""
from __future__ import annotations

import math
from typing import Any, Iterable

import pandas as pd

NUMERIC_INPUTS = [
    "income",
    "savings",
    "credit_usage",
    "loan_balance",
    "investment_portfolio",
    "monthly_essentials",
    "age",
    "credit_score",
]

# Allowed values for each categorical input. The backend validates against the
# same lists (bankBackend/.../FinanceOptions.java).
CATEGORIES: dict[str, list[str]] = {
    "risk_appetite": ["low", "medium", "high"],
    "employment_status": ["full-time", "part-time", "self-employed", "unemployed", "retired"],
    "education_level": ["in school", "high school", "bachelor's", "master's", "phd"],
    "long_term_goals": ["buy house", "retirement", "travel", "invest more"],
}

# Values written by older versions of the app, mapped onto the current categories.
ALIASES: dict[str, dict[str, str]] = {
    "employment_status": {"employed": "full-time"},
    "education_level": {"bachelor": "bachelor's", "master": "master's"},
    "long_term_goals": {
        "retirement savings": "retirement",
        "real estate investment": "buy house",
    },
}

ENGINEERED = ["debt_to_income_ratio", "disposable_income", "emergency_fund_months"]

NUMERIC_FEATURES = NUMERIC_INPUTS + ENGINEERED
CATEGORICAL_FEATURES = list(CATEGORIES)
FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES


class InvalidInput(ValueError):
    """Raised when a record cannot be used for prediction."""


def normalize_record(raw: Any) -> dict[str, Any]:
    """Validate one input record and return it in canonical form."""
    if not isinstance(raw, dict):
        raise InvalidInput("each record must be a JSON object")

    record: dict[str, Any] = {}
    for name in NUMERIC_INPUTS:
        value = raw.get(name)
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
            raise InvalidInput(f"'{name}' must be a number")
        if value < 0:
            raise InvalidInput(f"'{name}' must not be negative")
        record[name] = float(value)

    for name, allowed in CATEGORIES.items():
        value = raw.get(name)
        if not isinstance(value, str):
            raise InvalidInput(f"'{name}' must be one of: {', '.join(allowed)}")
        value = value.strip().lower()
        value = ALIASES.get(name, {}).get(value, value)
        if value not in allowed:
            raise InvalidInput(f"'{name}' must be one of: {', '.join(allowed)}")
        record[name] = value

    return record


def to_frame(records: Iterable[dict[str, Any]]) -> pd.DataFrame:
    """Build the model's feature matrix from normalized records."""
    frame = pd.DataFrame(list(records))
    frame["debt_to_income_ratio"] = (frame["loan_balance"] + frame["credit_usage"]) / (frame["income"] + 1)
    frame["disposable_income"] = frame["income"] - frame["monthly_essentials"]
    frame["emergency_fund_months"] = frame["savings"] / frame["monthly_essentials"].clip(lower=1)
    return frame[FEATURES]
