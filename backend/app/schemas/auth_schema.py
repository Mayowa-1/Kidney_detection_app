from __future__ import annotations

from marshmallow import EXCLUDE, Schema, ValidationError, fields, validate, validates_schema


class RegisterSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    full_name = fields.String(
        required=True,
        validate=validate.Length(min=2, max=100),
        error_messages={"required": "Full name is required."},
    )
    email = fields.Email(required=True, error_messages={"required": "Email is required."})
    password = fields.String(
        required=True,
        load_only=True,
        validate=validate.Length(min=8, max=128),
        error_messages={"required": "Password is required."},
    )
    confirm_password = fields.String(
        required=True,
        load_only=True,
        error_messages={"required": "Confirm password is required."},
    )

    @validates_schema
    def validate_passwords_match(self, data, **kwargs):
        if data.get("password") != data.get("confirm_password"):
            raise ValidationError(
                {"confirm_password": ["Confirm password must match password."]}
            )


class LoginSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    email = fields.Email(required=True, error_messages={"required": "Email is required."})
    password = fields.String(
        required=True,
        load_only=True,
        error_messages={"required": "Password is required."},
    )
