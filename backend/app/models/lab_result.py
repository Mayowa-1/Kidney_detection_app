from __future__ import annotations

from datetime import datetime

from app.extensions import db


class LabResult(db.Model):
    __tablename__ = "lab_results"

    id = db.Column(db.Integer, primary_key=True)
    prediction_id = db.Column(
        db.Integer,
        db.ForeignKey("predictions.id"),
        nullable=False,
        unique=True,
        index=True,
    )
    serum_creatinine = db.Column(db.Float, nullable=False)
    blood_urea = db.Column(db.Float, nullable=False)
    albumin = db.Column(db.Float, nullable=False)
    hemoglobin = db.Column(db.Float, nullable=False)
    potassium = db.Column(db.Float, nullable=False)
    blood_glucose = db.Column(db.Float, nullable=False)
    red_blood_cells = db.Column(db.String(20), nullable=False)
    pus_cells = db.Column(db.String(20), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    prediction = db.relationship("Prediction", back_populates="lab_result")

    def to_dict(self) -> dict:
        return {
            "serum_creatinine": self.serum_creatinine,
            "blood_urea": self.blood_urea,
            "albumin": self.albumin,
            "hemoglobin": self.hemoglobin,
            "potassium": self.potassium,
            "blood_glucose": self.blood_glucose,
            "red_blood_cells": self.red_blood_cells,
            "pus_cells": self.pus_cells,
        }
