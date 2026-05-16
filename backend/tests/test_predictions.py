from app import create_app
from app.extensions import db
from app.models import LabResult, Prediction, SymptomEntry


def make_client():
    app = create_app("testing")
    with app.app_context():
        db.create_all()
    return app, app.test_client()


def register_user(client, email="jane@example.com"):
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Jane Doe",
            "email": email,
            "password": "password123",
            "confirm_password": "password123",
        },
    )
    return response.get_json()["access_token"]


def valid_prediction_payload():
    return {
        "symptoms": {
            "diabetes_mellitus": True,
            "hypertension": True,
            "loss_of_appetite": False,
            "nausea_vomiting": False,
            "body_swelling": False,
            "sudden_weight_changes": False,
            "urine_changes": True,
            "fatigue_weakness": True,
            "frequent_urination": True,
        },
        "lab_values": {
            "serum_creatinine": 1.2,
            "blood_urea": 36,
            "albumin": 1,
            "hemoglobin": 15.4,
            "potassium": 4.4,
            "blood_glucose": 121,
            "red_blood_cells": "normal",
            "pus_cells": "normal",
        },
    }


def test_predict_requires_authentication():
    app, client = make_client()

    response = client.post("/api/predict", json=valid_prediction_payload())

    assert response.status_code == 401

    with app.app_context():
        db.drop_all()


def test_predict_rejects_invalid_lab_values():
    app, client = make_client()
    token = register_user(client)
    payload = valid_prediction_payload()
    payload["lab_values"]["serum_creatinine"] = 99

    response = client.post(
        "/api/predict",
        json=payload,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 422
    assert response.get_json()["error"] == "Validation error"

    with app.app_context():
        db.drop_all()


def test_predict_saves_prediction_for_logged_in_user():
    app, client = make_client()
    token = register_user(client)

    response = client.post(
        "/api/predict",
        json=valid_prediction_payload(),
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201
    payload = response.get_json()
    assert payload["risk_category"] in {"Low", "Medium", "High"}
    assert 0 <= payload["ckd_probability"] <= 1
    assert payload["model_prediction"] in {"CKD", "Not CKD"}
    assert payload["prediction_id"]
    assert isinstance(payload["contributing_factors"], list)
    assert payload["recommendation"]

    with app.app_context():
        assert db.session.query(Prediction).count() == 1
        assert db.session.query(SymptomEntry).count() == 1
        assert db.session.query(LabResult).count() == 1
        db.drop_all()


def create_prediction(client, token):
    response = client.post(
        "/api/predict",
        json=valid_prediction_payload(),
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 201
    return response.get_json()


def test_list_predictions_returns_logged_in_users_history():
    app, client = make_client()
    token = register_user(client)
    first = create_prediction(client, token)
    second = create_prediction(client, token)

    response = client.get(
        "/api/predictions",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["pagination"]["total"] == 2
    assert len(payload["predictions"]) == 2
    assert payload["predictions"][0]["id"] == second["prediction_id"]
    assert payload["predictions"][1]["id"] == first["prediction_id"]

    with app.app_context():
        db.drop_all()


def test_list_predictions_can_filter_by_risk_level():
    app, client = make_client()
    token = register_user(client)
    prediction = create_prediction(client, token)

    response = client.get(
        f"/api/predictions?risk={prediction['risk_category']}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["pagination"]["total"] == 1
    assert payload["predictions"][0]["risk_category"] == prediction["risk_category"]

    with app.app_context():
        db.drop_all()


def test_get_prediction_returns_single_detail():
    app, client = make_client()
    token = register_user(client)
    created = create_prediction(client, token)

    response = client.get(
        f"/api/predictions/{created['prediction_id']}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    payload = response.get_json()["prediction"]
    assert payload["id"] == created["prediction_id"]
    assert payload["symptoms"]["hypertension"] is True
    assert payload["lab_values"]["serum_creatinine"] == 1.2

    with app.app_context():
        db.drop_all()


def test_prediction_detail_is_private_to_owner():
    app, client = make_client()
    first_token = register_user(client, "first@example.com")
    second_token = register_user(client, "second@example.com")
    created = create_prediction(client, first_token)

    response = client.get(
        f"/api/predictions/{created['prediction_id']}",
        headers={"Authorization": f"Bearer {second_token}"},
    )

    assert response.status_code == 404

    with app.app_context():
        db.drop_all()


def test_download_prediction_pdf_returns_pdf_file():
    app, client = make_client()
    token = register_user(client)
    created = create_prediction(client, token)

    response = client.get(
        f"/api/predictions/{created['prediction_id']}/pdf",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.mimetype == "application/pdf"
    assert response.data.startswith(b"%PDF")
    assert "kidney_prediction_report" in response.headers["Content-Disposition"]

    with app.app_context():
        db.drop_all()


def test_prediction_pdf_is_private_to_owner():
    app, client = make_client()
    first_token = register_user(client, "first@example.com")
    second_token = register_user(client, "second@example.com")
    created = create_prediction(client, first_token)

    response = client.get(
        f"/api/predictions/{created['prediction_id']}/pdf",
        headers={"Authorization": f"Bearer {second_token}"},
    )

    assert response.status_code == 404

    with app.app_context():
        db.drop_all()
