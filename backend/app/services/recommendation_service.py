from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

from flask import current_app


RISK_THRESHOLDS = {
    "low_max_exclusive": 0.40,
    "medium_max_exclusive": 0.70,
}

OPTIONAL_SYMPTOM_MESSAGES = {
    "nausea_vomiting": "Nausea or vomiting reported",
    "sudden_weight_changes": "Sudden weight changes reported",
    "urine_changes": "Urine changes reported",
    "fatigue_weakness": "Fatigue or weakness reported",
    "frequent_urination": "Frequent urination reported",
}


def risk_category_from_probability(probability: float) -> str:
    if probability < RISK_THRESHOLDS["low_max_exclusive"]:
        return "Low"
    if probability < RISK_THRESHOLDS["medium_max_exclusive"]:
        return "Medium"
    return "High"


def recommendation_for_risk(risk_category: str) -> str:
    recommendations = {
        "Low": (
            "Low risk detected. Maintain healthy habits, monitor blood pressure "
            "and blood sugar, and seek medical advice if symptoms persist."
        ),
        "Medium": (
            "Medium risk detected. Some risk indicators are present. Schedule a "
            "medical checkup and consider repeat kidney function tests."
        ),
        "High": (
            "High risk detected. Please consult a nephrologist for professional "
            "medical evaluation and additional laboratory testing."
        ),
    }
    return recommendations[risk_category]


@lru_cache(maxsize=1)
def load_contributing_factor_rules(rules_path: str) -> list[dict[str, Any]]:
    path = Path(rules_path)
    if not path.exists():
        return []
    return json.loads(path.read_text(encoding="utf-8"))


def normalize_bool_feature(value: bool) -> str:
    return "yes" if value else "no"


def compare_rule(value: Any, operator: str, threshold: Any) -> bool:
    if operator == "==":
        return value == threshold
    if operator == ">":
        return float(value) > float(threshold)
    if operator == "<":
        return float(value) < float(threshold)
    if operator == ">=":
        return float(value) >= float(threshold)
    if operator == "<=":
        return float(value) <= float(threshold)
    return False


def build_rule_context(symptoms: dict, lab_values: dict) -> dict:
    return {
        **lab_values,
        "hypertension": normalize_bool_feature(symptoms["hypertension"]),
        "diabetes_mellitus": normalize_bool_feature(symptoms["diabetes_mellitus"]),
        "loss_of_appetite": normalize_bool_feature(symptoms["loss_of_appetite"]),
        "body_swelling": normalize_bool_feature(symptoms["body_swelling"]),
    }


def get_contributing_factors(symptoms: dict, lab_values: dict) -> list[str]:
    context = build_rule_context(symptoms, lab_values)
    rules = load_contributing_factor_rules(
        str(current_app.config["CONTRIBUTING_RULES_PATH"])
    )

    factors = []
    for rule in rules:
        feature = rule["feature"]
        if feature not in context:
            continue
        if compare_rule(context[feature], rule["operator"], rule["threshold"]):
            factors.append(rule["message"])

    for symptom, message in OPTIONAL_SYMPTOM_MESSAGES.items():
        if symptoms.get(symptom):
            factors.append(message)

    return factors[:8]
