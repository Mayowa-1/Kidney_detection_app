from __future__ import annotations

from datetime import datetime

from app.extensions import db


class SymptomEntry(db.Model):
    __tablename__ = "symptom_entries"

    id = db.Column(db.Integer, primary_key=True)
    prediction_id = db.Column(
        db.Integer,
        db.ForeignKey("predictions.id"),
        nullable=False,
        unique=True,
        index=True,
    )
    diabetes_mellitus = db.Column(db.Boolean, nullable=False)
    hypertension = db.Column(db.Boolean, nullable=False)
    loss_of_appetite = db.Column(db.Boolean, nullable=False)
    nausea_vomiting = db.Column(db.Boolean, nullable=False)
    body_swelling = db.Column(db.Boolean, nullable=False)
    sudden_weight_changes = db.Column(db.Boolean, nullable=False)
    urine_changes = db.Column(db.Boolean, nullable=False)
    fatigue_weakness = db.Column(db.Boolean, nullable=False)
    frequent_urination = db.Column(db.Boolean, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    prediction = db.relationship("Prediction", back_populates="symptom_entry")

    def to_dict(self) -> dict:
        return {
            "diabetes_mellitus": self.diabetes_mellitus,
            "hypertension": self.hypertension,
            "loss_of_appetite": self.loss_of_appetite,
            "nausea_vomiting": self.nausea_vomiting,
            "body_swelling": self.body_swelling,
            "sudden_weight_changes": self.sudden_weight_changes,
            "urine_changes": self.urine_changes,
            "fatigue_weakness": self.fatigue_weakness,
            "frequent_urination": self.frequent_urination,
        }
