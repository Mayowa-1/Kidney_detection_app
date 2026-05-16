from flask import Blueprint, current_app, jsonify
from sqlalchemy import text

from app.extensions import db


health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health_check():
    database_status = "unknown"
    try:
        db.session.execute(text("SELECT 1"))
        database_status = "ok"
    except Exception:
        database_status = "unavailable"
        db.session.rollback()

    model_path = current_app.config["MODEL_PATH"]
    feature_names_path = current_app.config["FEATURE_NAMES_PATH"]
    contributing_rules_path = current_app.config["CONTRIBUTING_RULES_PATH"]

    return (
        jsonify(
            {
                "status": "ok",
                "message": "Kidney prediction API is running",
                "database": database_status,
                "artifacts": {
                    "model": model_path.exists(),
                    "feature_names": feature_names_path.exists(),
                    "contributing_rules": contributing_rules_path.exists(),
                },
            }
        ),
        200,
    )
