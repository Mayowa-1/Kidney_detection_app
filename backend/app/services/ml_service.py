from __future__ import annotations

from functools import lru_cache
from pathlib import Path

import joblib
import pandas as pd
from flask import current_app


MODEL_FEATURES = [
    "albumin",
    "blood_glucose",
    "blood_urea",
    "serum_creatinine",
    "potassium",
    "hemoglobin",
    "red_blood_cells",
    "pus_cells",
    "hypertension",
    "diabetes_mellitus",
    "loss_of_appetite",
    "body_swelling",
]


def bool_to_yes_no(value: bool) -> str:
    return "yes" if value else "no"


@lru_cache(maxsize=1)
def load_model(model_path: str):
    path = Path(model_path)
    if not path.exists():
        raise FileNotFoundError(f"Model artifact not found at {path}")
    return joblib.load(path)


def build_model_input(symptoms: dict, lab_values: dict) -> pd.DataFrame:
    row = {
        "albumin": lab_values["albumin"],
        "blood_glucose": lab_values["blood_glucose"],
        "blood_urea": lab_values["blood_urea"],
        "serum_creatinine": lab_values["serum_creatinine"],
        "potassium": lab_values["potassium"],
        "hemoglobin": lab_values["hemoglobin"],
        "red_blood_cells": lab_values["red_blood_cells"],
        "pus_cells": lab_values["pus_cells"],
        "hypertension": bool_to_yes_no(symptoms["hypertension"]),
        "diabetes_mellitus": bool_to_yes_no(symptoms["diabetes_mellitus"]),
        "loss_of_appetite": bool_to_yes_no(symptoms["loss_of_appetite"]),
        "body_swelling": bool_to_yes_no(symptoms["body_swelling"]),
    }
    return pd.DataFrame([row], columns=MODEL_FEATURES)


def predict_ckd_probability(symptoms: dict, lab_values: dict) -> dict:
    model = load_model(str(current_app.config["MODEL_PATH"]))
    model_input = build_model_input(symptoms, lab_values)

    probability = float(model.predict_proba(model_input)[0, 1])
    raw_prediction = int(model.predict(model_input)[0])

    return {
        "ckd_probability": probability,
        "model_prediction": "CKD" if raw_prediction == 1 else "Not CKD",
    }
