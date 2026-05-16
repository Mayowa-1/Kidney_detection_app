# Kidney Disease ML Model

This folder contains the training workflow for the kidney disease prediction model.

## Expected Dataset

Place the UCI Chronic Kidney Disease CSV file at:

```text
ml/data/kidney_disease.csv
```

Source: UCI Machine Learning Repository, Chronic Kidney Disease dataset, DOI `10.24432/C5G020`.

The script supports common UCI CKD column names such as `al`, `bgr`, `bu`, `sc`, `pot`, `hemo`, `rbc`, `pc`, `htn`, `dm`, `appet`, `pe`, and `class`. It also supports a headerless 25-column UCI CSV.

## Install Dependencies

```bash
pip install -r ml/requirements.txt
```

## Train

```bash
python3 ml/src/train_model.py --data ml/data/kidney_disease.csv
```

## Saved Artifacts

The script writes these files to `ml/artifacts/`:

```text
kidney_model_pipeline.pkl
feature_names.json
metrics.json
feature_importance.json
contributing_factor_rules.json
```

`kidney_model_pipeline.pkl` contains the full preprocessing and ensemble model pipeline, so the Flask backend only needs to load this one file for prediction.
`contributing_factor_rules.json` gives the backend reusable first-version rules for explaining likely risk drivers.

## Risk Categories

The model predicts CKD probability first, then the app maps probability to risk:

```text
Low:    probability < 0.40
Medium: 0.40 <= probability < 0.70
High:   probability >= 0.70
```

## Model Inputs

The trained model uses UCI fields that the web app can collect reliably:

```text
albumin
blood_glucose
blood_urea
serum_creatinine
potassium
hemoglobin
red_blood_cells
pus_cells
hypertension
diabetes_mellitus
loss_of_appetite
body_swelling
```

The app may collect extra symptoms such as nausea, urine changes, fatigue, and frequent urination. Those should be used for contributing-factor explanations and recommendations unless a future training dataset includes matching columns.
