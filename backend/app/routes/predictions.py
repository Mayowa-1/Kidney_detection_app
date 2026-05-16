from __future__ import annotations

from flask import Blueprint, current_app, request, send_file
from flask_jwt_extended import get_jwt_identity, jwt_required
from marshmallow import ValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models import LabResult, Prediction, SymptomEntry, User
from app.schemas.prediction_schema import PredictionRequestSchema
from app.services.pdf_service import generate_prediction_pdf
from app.services.ml_service import predict_ckd_probability
from app.services.recommendation_service import (
    get_contributing_factors,
    recommendation_for_risk,
    risk_category_from_probability,
)
from app.utils.responses import error_response, success_response


predictions_bp = Blueprint("predictions", __name__)
prediction_request_schema = PredictionRequestSchema()


def get_current_user() -> User | None:
    user_id = int(get_jwt_identity())
    return db.session.get(User, user_id)


def get_user_prediction_or_404(prediction_id: int, user_id: int) -> Prediction | None:
    return Prediction.query.filter_by(id=prediction_id, user_id=user_id).first()


@predictions_bp.post("/predict")
@jwt_required()
def predict():
    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("Request body must be valid JSON.")

    try:
        data = prediction_request_schema.load(json_data)
    except ValidationError as exc:
        return error_response(
            "Validation failed.",
            status_code=422,
            error="Validation error",
            details=exc.messages,
        )

    user = get_current_user()
    if not user:
        return error_response("User not found.", status_code=404, error="Not found")

    symptoms = data["symptoms"]
    lab_values = data["lab_values"]

    try:
        model_result = predict_ckd_probability(symptoms, lab_values)
    except FileNotFoundError as exc:
        return error_response(str(exc), status_code=503, error="Model unavailable")
    except Exception:
        current_app.logger.exception("Prediction generation failed")
        return error_response(
            "Unable to generate prediction at this time.",
            status_code=500,
            error="Prediction error",
        )

    ckd_probability = model_result["ckd_probability"]
    risk_category = risk_category_from_probability(ckd_probability)
    contributing_factors = get_contributing_factors(symptoms, lab_values)
    recommendation = recommendation_for_risk(risk_category)

    prediction = Prediction(
        user_id=user.id,
        risk_category=risk_category,
        ckd_probability=ckd_probability,
        model_prediction=model_result["model_prediction"],
        contributing_factors=contributing_factors,
        recommendation=recommendation,
    )

    symptom_entry = SymptomEntry(prediction=prediction, **symptoms)
    lab_result = LabResult(prediction=prediction, **lab_values)

    try:
        db.session.add(prediction)
        db.session.add(symptom_entry)
        db.session.add(lab_result)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return error_response(
            "Prediction was generated but could not be saved.",
            status_code=500,
            error="Database error",
        )

    return success_response(
        "Prediction generated successfully.",
        {
            "prediction": prediction.to_detail_dict(),
            "prediction_id": prediction.id,
            "risk_category": risk_category,
            "ckd_probability": ckd_probability,
            "model_prediction": model_result["model_prediction"],
            "contributing_factors": contributing_factors,
            "recommendation": recommendation,
            "created_at": (
                prediction.created_at.isoformat() if prediction.created_at else None
            ),
        },
        status_code=201,
    )


@predictions_bp.get("/predictions")
@jwt_required()
def list_predictions():
    user = get_current_user()
    if not user:
        return error_response("User not found.", status_code=404, error="Not found")

    risk_filter = request.args.get("risk")
    page = request.args.get("page", 1, type=int)
    limit = request.args.get("limit", 10, type=int)
    page = max(page, 1)
    limit = min(max(limit, 1), 50)

    query = Prediction.query.filter_by(user_id=user.id)
    if risk_filter:
        normalized_risk = risk_filter.strip().title()
        if normalized_risk not in {"Low", "Medium", "High"}:
            return error_response(
                "Risk filter must be Low, Medium, or High.",
                status_code=422,
                error="Validation error",
            )
        query = query.filter_by(risk_category=normalized_risk)

    pagination = query.order_by(Prediction.created_at.desc()).paginate(
        page=page,
        per_page=limit,
        error_out=False,
    )

    return success_response(
        "Predictions fetched successfully.",
        {
            "predictions": [
                prediction.to_summary_dict() for prediction in pagination.items
            ],
            "pagination": {
                "page": pagination.page,
                "limit": pagination.per_page,
                "total": pagination.total,
                "pages": pagination.pages,
                "has_next": pagination.has_next,
                "has_prev": pagination.has_prev,
            },
        },
    )


@predictions_bp.get("/predictions/<int:prediction_id>")
@jwt_required()
def get_prediction(prediction_id: int):
    user = get_current_user()
    if not user:
        return error_response("User not found.", status_code=404, error="Not found")

    prediction = get_user_prediction_or_404(prediction_id, user.id)
    if not prediction:
        return error_response("Prediction not found.", status_code=404, error="Not found")

    return success_response(
        "Prediction fetched successfully.",
        {"prediction": prediction.to_detail_dict()},
    )


@predictions_bp.get("/predictions/<int:prediction_id>/pdf")
@jwt_required()
def download_prediction_pdf(prediction_id: int):
    user = get_current_user()
    if not user:
        return error_response("User not found.", status_code=404, error="Not found")

    prediction = get_user_prediction_or_404(prediction_id, user.id)
    if not prediction:
        return error_response("Prediction not found.", status_code=404, error="Not found")

    pdf_buffer = generate_prediction_pdf(user, prediction)
    filename = f"kidney_prediction_report_{prediction.id}.pdf"

    return send_file(
        pdf_buffer,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=filename,
    )
