"""Train a chronic kidney disease risk model from the UCI CKD CSV dataset.

The model predicts the binary CKD target, then the application maps the
predicted CKD probability into Low, Medium, or High risk categories.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.svm import SVC

try:
    from xgboost import XGBClassifier
except ImportError as exc:  # pragma: no cover - dependency setup guidance
    raise SystemExit(
        "xgboost is required. Install dependencies with: "
        "pip install -r ml/requirements.txt"
    ) from exc


UCI_HEADERLESS_COLUMNS = [
    "age",
    "bp",
    "sg",
    "al",
    "su",
    "rbc",
    "pc",
    "pcc",
    "ba",
    "bgr",
    "bu",
    "sc",
    "sod",
    "pot",
    "hemo",
    "pcv",
    "wc",
    "rc",
    "htn",
    "dm",
    "cad",
    "appet",
    "pe",
    "ane",
    "class",
]

TARGET_ALIASES = ["class", "classification", "target", "ckd"]

COLUMN_ALIASES = {
    "albumin": ["albumin", "al", "alalbumin"],
    "blood_glucose": ["blood_glucose", "blood_glucose_random", "bgr"],
    "blood_urea": ["blood_urea", "bu"],
    "serum_creatinine": ["serum_creatinine", "sc"],
    "potassium": ["potassium", "pot"],
    "hemoglobin": ["hemoglobin", "hemogoblin", "hemo"],
    "red_blood_cells": ["red_blood_cells", "rbcred_blood_cells", "rbc"],
    "pus_cells": ["pus_cells", "pcpus_cell", "pc"],
    "hypertension": ["hypertension", "htn"],
    "diabetes_mellitus": ["diabetes_mellitus", "dm"],
    "loss_of_appetite": ["loss_of_appetite", "appetite", "appet"],
    "body_swelling": ["body_swelling", "pedal_edema", "pe"],
}

NUMERIC_FEATURES = [
    "albumin",
    "blood_glucose",
    "blood_urea",
    "serum_creatinine",
    "potassium",
    "hemoglobin",
]

CATEGORICAL_FEATURES = [
    "red_blood_cells",
    "pus_cells",
    "hypertension",
    "diabetes_mellitus",
    "loss_of_appetite",
    "body_swelling",
]

MODEL_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES

RISK_THRESHOLDS = {
    "low_max_exclusive": 0.40,
    "medium_max_exclusive": 0.70,
}

FEATURE_UNITS = {
    "albumin": "0-5 urine albumin scale",
    "blood_glucose": "mg/dL",
    "blood_urea": "mg/dL",
    "serum_creatinine": "mg/dL",
    "potassium": "mEq/L",
    "hemoglobin": "g/dL",
}

OPTIONAL_APP_FIELDS_FOR_CONTRIBUTING_FACTORS = [
    "nausea_vomiting",
    "sudden_weight_changes",
    "urine_changes",
    "fatigue_weakness",
    "frequent_urination",
]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Train the CKD risk model.")
    parser.add_argument(
        "--data",
        type=Path,
        default=Path("ml/data/kidney_disease.csv"),
        help="Path to the UCI CKD CSV file.",
    )
    parser.add_argument(
        "--artifacts-dir",
        type=Path,
        default=Path("ml/artifacts"),
        help="Directory where model artifacts will be saved.",
    )
    parser.add_argument("--test-size", type=float, default=0.2)
    parser.add_argument("--random-state", type=int, default=42)
    parser.add_argument(
        "--skip-permutation-importance",
        action="store_true",
        help="Skip slower permutation importance calculation.",
    )
    return parser.parse_args()


def clean_column_name(column: Any) -> str:
    return (
        str(column)
        .strip()
        .lower()
        .replace(" ", "_")
        .replace("-", "_")
        .replace(".", "_")
        .replace("/", "_")
    )


def load_dataset(csv_path: Path) -> pd.DataFrame:
    if not csv_path.exists():
        raise FileNotFoundError(
            f"Dataset not found at {csv_path}. Place the UCI CKD CSV there or "
            "pass a path with --data."
        )

    df = pd.read_csv(csv_path)
    df.columns = [clean_column_name(column) for column in df.columns]

    if not any(column in df.columns for column in TARGET_ALIASES) and df.shape[1] == 25:
        df = pd.read_csv(csv_path, header=None, names=UCI_HEADERLESS_COLUMNS)
        df.columns = [clean_column_name(column) for column in df.columns]

    return df


def normalize_cell(value: Any) -> Any:
    if pd.isna(value):
        return np.nan
    if isinstance(value, str):
        cleaned = value.strip().lower()
        cleaned = cleaned.replace("\t", "")
        if cleaned in {"", "?", "nan", "none", "null"}:
            return np.nan
        return cleaned
    return value


def normalize_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    cleaned = df.copy()
    for column in cleaned.columns:
        if cleaned[column].dtype == object:
            cleaned[column] = cleaned[column].map(normalize_cell)
    return cleaned


def find_column(df: pd.DataFrame, aliases: list[str]) -> str:
    for alias in aliases:
        normalized_alias = clean_column_name(alias)
        if normalized_alias in df.columns:
            return normalized_alias
    raise KeyError(f"Missing required column. Expected one of: {aliases}")


def normalize_yes_no(value: Any) -> Any:
    if pd.isna(value):
        return np.nan
    text = str(value).strip().lower()
    yes_values = {"yes", "y", "true", "1", "present", "abnormal", "poor"}
    no_values = {"no", "n", "false", "0", "notpresent", "normal", "good"}
    if text in yes_values:
        return "yes"
    if text in no_values:
        return "no"
    return text


def normalize_normal_abnormal(value: Any) -> Any:
    if pd.isna(value):
        return np.nan
    text = str(value).strip().lower()
    if text in {"normal", "no", "false"}:
        return "normal"
    if text in {"abnormal", "yes", "true"}:
        return "abnormal"
    if text == "1":
        return "normal"
    if text == "0":
        return "abnormal"
    return text


def normalize_appetite_as_loss_of_appetite(value: Any) -> Any:
    if pd.isna(value):
        return np.nan
    text = str(value).strip().lower()
    if text in {"poor", "yes", "y", "true"}:
        return "yes"
    if text in {"good", "no", "n", "false"}:
        return "no"
    if text == "0":
        return "yes"
    if text == "1":
        return "no"
    return text


def build_model_frame(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    df = normalize_dataframe(df)

    target_column = find_column(df, TARGET_ALIASES)
    target = df[target_column].map(normalize_cell).astype(str).str.strip().str.lower()
    y = target.map(
        {
            "ckd": 1,
            "yes": 1,
            "true": 1,
            "1": 1,
            "notckd": 0,
            "not_ckd": 0,
            "no_ckd": 0,
            "no": 0,
            "false": 0,
            "0": 0,
        }
    )

    if y.isna().any():
        bad_values = sorted(target[y.isna()].dropna().unique().tolist())
        raise ValueError(f"Unexpected target values found: {bad_values}")

    features = pd.DataFrame(index=df.index)
    for feature_name, aliases in COLUMN_ALIASES.items():
        source_column = find_column(df, aliases)
        features[feature_name] = df[source_column]

    for feature in NUMERIC_FEATURES:
        features[feature] = pd.to_numeric(features[feature], errors="coerce")

    features["red_blood_cells"] = features["red_blood_cells"].map(
        normalize_normal_abnormal
    )
    features["pus_cells"] = features["pus_cells"].map(normalize_normal_abnormal)
    features["hypertension"] = features["hypertension"].map(normalize_yes_no)
    features["diabetes_mellitus"] = features["diabetes_mellitus"].map(
        normalize_yes_no
    )
    features["loss_of_appetite"] = features["loss_of_appetite"].map(
        normalize_appetite_as_loss_of_appetite
    )
    features["body_swelling"] = features["body_swelling"].map(normalize_yes_no)

    return features[MODEL_FEATURES], y.astype(int)


def risk_category_from_probability(probability: float) -> str:
    if probability < RISK_THRESHOLDS["low_max_exclusive"]:
        return "Low"
    if probability < RISK_THRESHOLDS["medium_max_exclusive"]:
        return "Medium"
    return "High"


def augment_healthy_boundary_samples(
    X: pd.DataFrame, y: pd.Series, random_state: int, n_samples: int = 40
) -> tuple[pd.DataFrame, pd.Series]:
    """Add synthetic healthy (Not-CKD) samples with hemoglobin in the 12.0–12.65 range.

    The original UCI dataset has zero healthy patients with hemoglobin below 12.65,
    which causes the model to treat any hemoglobin < 12.65 as a strong CKD signal.
    Clinically, hemoglobin 12.0–12.65 is normal for many individuals. This function
    generates realistic healthy samples in that gap so the model doesn't over-rely
    on hemoglobin alone for borderline values.
    """
    rng = np.random.default_rng(random_state)

    # Distributions derived from existing Not-CKD patients in the dataset
    synthetic_rows = []
    for _ in range(n_samples):
        row = {
            "albumin": 0.0,  # all Not-CKD have albumin=0
            "blood_glucose": rng.uniform(70, 140),
            "blood_urea": rng.uniform(7, 25),
            "serum_creatinine": rng.uniform(0.4, 1.2),
            "potassium": rng.uniform(3.5, 5.0),
            "hemoglobin": rng.uniform(12.0, 12.65),
            "red_blood_cells": "normal",
            "pus_cells": "normal",
            "hypertension": "no",
            "diabetes_mellitus": "no",
            "loss_of_appetite": "no",
            "body_swelling": "no",
        }
        synthetic_rows.append(row)

    synthetic_X = pd.DataFrame(synthetic_rows, columns=MODEL_FEATURES)
    synthetic_y = pd.Series([0] * n_samples, dtype=int)

    augmented_X = pd.concat([X, synthetic_X], ignore_index=True)
    augmented_y = pd.concat([y, synthetic_y], ignore_index=True)

    return augmented_X, augmented_y


def build_pipeline(random_state: int) -> Pipeline:
    numeric_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("numeric", numeric_pipeline, NUMERIC_FEATURES),
            ("categorical", categorical_pipeline, CATEGORICAL_FEATURES),
        ]
    )

    random_forest = RandomForestClassifier(
        n_estimators=300,
        class_weight="balanced",
        random_state=random_state,
        n_jobs=-1,
    )
    svm = SVC(
        kernel="rbf",
        probability=True,
        class_weight="balanced",
        random_state=random_state,
    )
    xgboost = XGBClassifier(
        n_estimators=300,
        max_depth=3,
        learning_rate=0.05,
        subsample=0.9,
        colsample_bytree=0.9,
        objective="binary:logistic",
        eval_metric="logloss",
        random_state=random_state,
        n_jobs=-1,
    )

    model = VotingClassifier(
        estimators=[
            ("random_forest", random_forest),
            ("svm", svm),
            ("xgboost", xgboost),
        ],
        voting="soft",
        weights=[2, 1, 2],
    )

    return Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("model", model),
        ]
    )


def calculate_permutation_importance(
    pipeline: Pipeline, X_test: pd.DataFrame, y_test: pd.Series, random_state: int
) -> list[dict[str, Any]]:
    scoring = "roc_auc" if y_test.nunique() == 2 else "accuracy"
    result = permutation_importance(
        pipeline,
        X_test,
        y_test,
        scoring=scoring,
        n_repeats=10,
        random_state=random_state,
        n_jobs=-1,
    )

    rows = []
    for index, feature in enumerate(MODEL_FEATURES):
        rows.append(
            {
                "feature": feature,
                "importance_mean": float(result.importances_mean[index]),
                "importance_std": float(result.importances_std[index]),
            }
        )
    return sorted(rows, key=lambda row: row["importance_mean"], reverse=True)


def original_feature_from_transformed_name(transformed_name: str) -> str:
    if transformed_name.startswith("numeric__"):
        return transformed_name.replace("numeric__", "", 1)

    if transformed_name.startswith("categorical__"):
        cleaned_name = transformed_name.replace("categorical__", "", 1)
        for feature in CATEGORICAL_FEATURES:
            if cleaned_name == feature or cleaned_name.startswith(f"{feature}_"):
                return feature

    return transformed_name


def calculate_tree_feature_importance(pipeline: Pipeline) -> list[dict[str, Any]]:
    preprocessor = pipeline.named_steps["preprocessor"]
    voting_model = pipeline.named_steps["model"]
    transformed_features = preprocessor.get_feature_names_out()

    aggregate_scores = {feature: [] for feature in MODEL_FEATURES}
    for estimator_name in ["random_forest", "xgboost"]:
        estimator = voting_model.named_estimators_[estimator_name]
        importances = getattr(estimator, "feature_importances_", None)
        if importances is None:
            continue

        feature_scores = {feature: 0.0 for feature in MODEL_FEATURES}
        for transformed_name, score in zip(transformed_features, importances):
            original_feature = original_feature_from_transformed_name(transformed_name)
            if original_feature in feature_scores:
                feature_scores[original_feature] += float(score)

        total = sum(feature_scores.values()) or 1.0
        for feature, score in feature_scores.items():
            aggregate_scores[feature].append(score / total)

    rows = []
    for feature, scores in aggregate_scores.items():
        if not scores:
            importance = 0.0
        else:
            importance = float(np.mean(scores))
        rows.append({"feature": feature, "importance_mean": importance})

    return sorted(rows, key=lambda row: row["importance_mean"], reverse=True)


def build_feature_metadata() -> dict[str, Any]:
    return {
        "model_features": MODEL_FEATURES,
        "numeric_features": NUMERIC_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "optional_app_fields_for_contributing_factors": (
            OPTIONAL_APP_FIELDS_FOR_CONTRIBUTING_FACTORS
        ),
        "categorical_allowed_values": {
            "red_blood_cells": ["normal", "abnormal"],
            "pus_cells": ["normal", "abnormal"],
            "hypertension": ["yes", "no"],
            "diabetes_mellitus": ["yes", "no"],
            "loss_of_appetite": ["yes", "no"],
            "body_swelling": ["yes", "no"],
        },
        "feature_units": FEATURE_UNITS,
        "label_mapping": {"notckd": 0, "ckd": 1},
        "risk_thresholds": RISK_THRESHOLDS,
    }


def build_contributing_factor_rules() -> list[dict[str, Any]]:
    return [
        {
            "feature": "serum_creatinine",
            "operator": ">",
            "threshold": 1.3,
            "message": "High serum creatinine",
        },
        {
            "feature": "blood_urea",
            "operator": ">",
            "threshold": 40,
            "message": "Elevated blood urea",
        },
        {
            "feature": "hemoglobin",
            "operator": "<",
            "threshold": 12,
            "message": "Low hemoglobin",
        },
        {
            "feature": "potassium",
            "operator": ">",
            "threshold": 5.2,
            "message": "High potassium",
        },
        {
            "feature": "blood_glucose",
            "operator": ">",
            "threshold": 140,
            "message": "Elevated blood glucose",
        },
        {
            "feature": "albumin",
            "operator": ">",
            "threshold": 0,
            "message": "Albumin detected",
        },
        {
            "feature": "hypertension",
            "operator": "==",
            "threshold": "yes",
            "message": "Hypertension reported",
        },
        {
            "feature": "diabetes_mellitus",
            "operator": "==",
            "threshold": "yes",
            "message": "Diabetes mellitus reported",
        },
        {
            "feature": "red_blood_cells",
            "operator": "==",
            "threshold": "abnormal",
            "message": "Abnormal red blood cells",
        },
        {
            "feature": "pus_cells",
            "operator": "==",
            "threshold": "abnormal",
            "message": "Abnormal pus cells",
        },
        {
            "feature": "body_swelling",
            "operator": "==",
            "threshold": "yes",
            "message": "Body swelling reported",
        },
        {
            "feature": "loss_of_appetite",
            "operator": "==",
            "threshold": "yes",
            "message": "Loss of appetite reported",
        },
    ]


def main() -> None:
    args = parse_args()
    args.artifacts_dir.mkdir(parents=True, exist_ok=True)

    raw_df = load_dataset(args.data)
    X, y = build_model_frame(raw_df)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=args.test_size,
        random_state=args.random_state,
        stratify=y,
    )

    # Augment training set with synthetic healthy samples in the hemoglobin
    # 12.0–12.65 gap where the original dataset has zero Not-CKD examples.
    X_train, y_train = augment_healthy_boundary_samples(
        X_train, y_train, random_state=args.random_state, n_samples=40
    )

    pipeline = build_pipeline(args.random_state)
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    y_probability = pipeline.predict_proba(X_test)[:, 1]

    metrics = {
        "accuracy": float(accuracy_score(y_test, y_pred)),
        "roc_auc": float(roc_auc_score(y_test, y_probability)),
        "classification_report": classification_report(
            y_test,
            y_pred,
            target_names=["notckd", "ckd"],
            output_dict=True,
        ),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        "risk_distribution_on_test_set": {
            category: int(count)
            for category, count in pd.Series(
                [risk_category_from_probability(p) for p in y_probability]
            )
            .value_counts()
            .sort_index()
            .items()
        },
    }

    feature_importance = []
    if not args.skip_permutation_importance:
        try:
            feature_importance = calculate_permutation_importance(
                pipeline, X_test, y_test, args.random_state
            )
        except Exception as exc:  # pragma: no cover - non-critical artifact
            metrics["feature_importance_warning"] = str(exc)
            feature_importance = calculate_tree_feature_importance(pipeline)
    else:
        feature_importance = calculate_tree_feature_importance(pipeline)

    model_path = args.artifacts_dir / "kidney_model_pipeline.pkl"
    feature_path = args.artifacts_dir / "feature_names.json"
    metrics_path = args.artifacts_dir / "metrics.json"
    importance_path = args.artifacts_dir / "feature_importance.json"
    rules_path = args.artifacts_dir / "contributing_factor_rules.json"

    joblib.dump(pipeline, model_path)
    feature_path.write_text(json.dumps(build_feature_metadata(), indent=2), encoding="utf-8")
    metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    importance_path.write_text(json.dumps(feature_importance, indent=2), encoding="utf-8")
    rules_path.write_text(
        json.dumps(build_contributing_factor_rules(), indent=2), encoding="utf-8"
    )

    print(f"Saved model pipeline: {model_path}")
    print(f"Saved feature metadata: {feature_path}")
    print(f"Saved metrics: {metrics_path}")
    print(f"Saved feature importance: {importance_path}")
    print(f"Saved contributing factor rules: {rules_path}")
    print(f"Accuracy: {metrics['accuracy']:.4f}")
    print(f"ROC-AUC: {metrics['roc_auc']:.4f}")
    print("Confusion matrix:")
    print(np.array(metrics["confusion_matrix"]))


if __name__ == "__main__":
    main()
