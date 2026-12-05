"""Train the discretionary-budget model and save it with its test metrics."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import joblib
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

from features import CATEGORICAL_FEATURES, CATEGORIES, NUMERIC_FEATURES, normalize_record, to_frame

TARGET = "recommended_discretionary"


def build_pipeline() -> Pipeline:
    preprocessor = ColumnTransformer([
        ("num", "passthrough", NUMERIC_FEATURES),
        ("cat", OneHotEncoder(categories=[CATEGORIES[c] for c in CATEGORICAL_FEATURES],
                              handle_unknown="ignore"), CATEGORICAL_FEATURES),
    ])
    model = HistGradientBoostingRegressor(max_iter=400, learning_rate=0.08, random_state=42)
    return Pipeline([("preprocessor", preprocessor), ("model", model)])


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=Path("data/financial_data.csv"))
    parser.add_argument("--output", type=Path, default=Path("model/financial_model.joblib"))
    args = parser.parse_args()

    data = pd.read_csv(args.data)
    X = to_frame(normalize_record(row) for row in data.drop(columns=[TARGET]).to_dict("records"))
    y = data[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    pipeline = build_pipeline().fit(X_train, y_train)

    predictions = pipeline.predict(X_test)
    metrics = {
        "mae": round(float(mean_absolute_error(y_test, predictions)), 2),
        "r2": round(float(r2_score(y_test, predictions)), 4),
        "target_mean": round(float(y_test.mean()), 2),
        "train_rows": len(X_train),
        "test_rows": len(X_test),
        "sklearn_version": sklearn.__version__,
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, args.output)
    args.output.with_name("metrics.json").write_text(json.dumps(metrics, indent=2))
    print(f"Saved model to {args.output}: MAE={metrics['mae']} GEL, R²={metrics['r2']}")


if __name__ == "__main__":
    main()
