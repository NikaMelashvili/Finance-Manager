"""Prediction API for the Finance Manager backend.

POST /predict  {"records": [{...}, ...]}  ->  {"predictions": [123.45, ...]}
GET  /health                              ->  {"status": "ok"}
"""
from __future__ import annotations

import os

import joblib
from flask import Flask, jsonify, request

from features import InvalidInput, normalize_record, to_frame

MAX_RECORDS = 120
MODEL_PATH = os.environ.get("MODEL_PATH", "model/financial_model.joblib")


def create_app(model=None) -> Flask:
    app = Flask(__name__)
    app.config["MODEL"] = model if model is not None else joblib.load(MODEL_PATH)

    @app.get("/health")
    def health():
        return jsonify(status="ok")

    @app.post("/predict")
    def predict():
        body = request.get_json(silent=True)
        records = body.get("records") if isinstance(body, dict) else None
        if not isinstance(records, list) or not records:
            return _bad_request("Body must be a JSON object with a non-empty 'records' list.")
        if len(records) > MAX_RECORDS:
            return _bad_request(f"At most {MAX_RECORDS} records per request.")

        normalized = []
        for index, raw in enumerate(records):
            try:
                normalized.append(normalize_record(raw))
            except InvalidInput as error:
                return _bad_request(f"records[{index}]: {error}")

        predictions = app.config["MODEL"].predict(to_frame(normalized))
        return jsonify(predictions=[round(max(0.0, float(p)), 2) for p in predictions])

    return app


def _bad_request(message: str):
    return jsonify(error=message), 400


if __name__ == "__main__":
    create_app().run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
