from __future__ import annotations

from marshmallow import EXCLUDE, Schema, fields, pre_load, validate


class SymptomSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    diabetes_mellitus = fields.Boolean(required=True)
    hypertension = fields.Boolean(required=True)
    loss_of_appetite = fields.Boolean(required=True)
    nausea_vomiting = fields.Boolean(required=True)
    body_swelling = fields.Boolean(required=True)
    sudden_weight_changes = fields.Boolean(required=True)
    urine_changes = fields.Boolean(required=True)
    fatigue_weakness = fields.Boolean(required=True)
    frequent_urination = fields.Boolean(required=True)


class LabValueSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    @pre_load
    def normalize_choice_values(self, data, **kwargs):
        for field_name in ["red_blood_cells", "pus_cells"]:
            value = data.get(field_name)
            if isinstance(value, str):
                data[field_name] = value.strip().lower()
        return data

    serum_creatinine = fields.Float(
        required=True,
        validate=validate.Range(min=0.1, max=20.0),
    )
    blood_urea = fields.Float(
        required=True,
        validate=validate.Range(min=1, max=300),
    )
    albumin = fields.Float(
        required=True,
        validate=validate.Range(min=0, max=5),
    )
    hemoglobin = fields.Float(
        required=True,
        validate=validate.Range(min=3, max=20),
    )
    potassium = fields.Float(
        required=True,
        validate=validate.Range(min=1.0, max=10.0),
    )
    blood_glucose = fields.Float(
        required=True,
        validate=validate.Range(min=40, max=600),
    )
    red_blood_cells = fields.String(
        required=True,
        validate=validate.OneOf(["normal", "abnormal"]),
    )
    pus_cells = fields.String(
        required=True,
        validate=validate.OneOf(["normal", "abnormal"]),
    )


class PredictionRequestSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    symptoms = fields.Nested(SymptomSchema, required=True)
    lab_values = fields.Nested(LabValueSchema, required=True)
