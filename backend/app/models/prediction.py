from __future__ import annotations

from datetime import datetime

from app.extensions import db


class Prediction(db.Model):
    __tablename__ = "predictions"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    risk_category = db.Column(db.String(20), nullable=False)
    ckd_probability = db.Column(db.Float, nullable=False)
    model_prediction = db.Column(db.String(20), nullable=False)
    contributing_factors = db.Column(db.JSON, nullable=False, default=list)
    recommendation = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    user = db.relationship("User", back_populates="predictions")
    symptom_entry = db.relationship(
        "SymptomEntry",
        back_populates="prediction",
        cascade="all, delete-orphan",
        uselist=False,
    )
    lab_result = db.relationship(
        "LabResult",
        back_populates="prediction",
        cascade="all, delete-orphan",
        uselist=False,
    )

    def to_summary_dict(self) -> dict:
        return {
            "id": self.id,
            "risk_category": self.risk_category,
            "ckd_probability": self.ckd_probability,
            "model_prediction": self.model_prediction,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def to_detail_dict(self) -> dict:
        data = self.to_summary_dict()
        data.update(
            {
                "contributing_factors": self.contributing_factors,
                "recommendation": self.recommendation,
                "symptoms": (
                    self.symptom_entry.to_dict() if self.symptom_entry else None
                ),
                "lab_values": self.lab_result.to_dict() if self.lab_result else None,
            }
        )
        return data
