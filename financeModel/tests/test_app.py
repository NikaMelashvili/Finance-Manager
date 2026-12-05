import copy
import json
from pathlib import Path

import pytest

from app import create_app
from features import InvalidInput, normalize_record

EXAMPLE = json.loads((Path(__file__).parent.parent / "resources" / "request.json").read_text())["records"][0]


class FakeModel:
    def predict(self, frame):
        return [-50.0 if income == 0 else income * 0.1 for income in frame["income"]]


@pytest.fixture
def client():
    return create_app(model=FakeModel()).test_client()


def test_health(client):
    assert client.get("/health").get_json() == {"status": "ok"}


def test_predicts_each_record_and_clips_negatives(client):
    broke = dict(EXAMPLE, income=0)
    response = client.post("/predict", json={"records": [EXAMPLE, broke]})
    assert response.status_code == 200
    assert response.get_json() == {"predictions": [500.0, 0.0]}


@pytest.mark.parametrize("body", [None, {}, {"records": []}, {"records": "nope"}, [EXAMPLE]])
def test_rejects_malformed_bodies(client, body):
    assert client.post("/predict", json=body).status_code == 400


def test_reports_which_record_is_invalid(client):
    bad = dict(EXAMPLE, risk_appetite="reckless")
    response = client.post("/predict", json={"records": [EXAMPLE, bad]})
    assert response.status_code == 400
    assert response.get_json()["error"].startswith("records[1]: 'risk_appetite'")


def test_normalizes_case_and_legacy_values():
    legacy = dict(EXAMPLE, risk_appetite="Medium", employment_status="Employed",
                  education_level="Bachelor", long_term_goals="Real estate investment")
    record = normalize_record(legacy)
    assert record["risk_appetite"] == "medium"
    assert record["employment_status"] == "full-time"
    assert record["education_level"] == "bachelor's"
    assert record["long_term_goals"] == "buy house"


@pytest.mark.parametrize("field,value", [("income", None), ("income", "100"), ("age", True), ("savings", -1)])
def test_rejects_bad_numbers(field, value):
    record = copy.deepcopy(EXAMPLE)
    record[field] = value
    with pytest.raises(InvalidInput):
        normalize_record(record)


def test_trained_model_is_sensible():
    """Only runs where the model has been trained (e.g. inside the Docker image)."""
    model_path = Path(__file__).parent.parent / "model" / "financial_model.joblib"
    if not model_path.exists():
        pytest.skip("model not trained")
    client = create_app().test_client()
    frugal = dict(EXAMPLE, risk_appetite="low", long_term_goals="buy house")
    relaxed = dict(EXAMPLE, risk_appetite="high", long_term_goals="travel")
    low, high = client.post("/predict", json={"records": [frugal, relaxed]}).get_json()["predictions"]
    assert 0 < low < high < EXAMPLE["income"]
