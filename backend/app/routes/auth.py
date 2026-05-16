from __future__ import annotations

from flask import Blueprint, request
from flask_jwt_extended import create_access_token, create_refresh_token, get_jwt_identity, jwt_required
from marshmallow import ValidationError
from sqlalchemy.exc import IntegrityError

from app.extensions import bcrypt, db
from app.models import User
from app.schemas.auth_schema import LoginSchema, RegisterSchema
from app.utils.responses import error_response, success_response


auth_bp = Blueprint("auth", __name__)

register_schema = RegisterSchema()
login_schema = LoginSchema()


def build_auth_payload(user: User) -> dict:
    identity = str(user.id)
    claims = {"email": user.email}
    return {
        "user": user.to_dict(),
        "access_token": create_access_token(
            identity=identity,
            additional_claims=claims,
        ),
        "refresh_token": create_refresh_token(
            identity=identity,
            additional_claims=claims,
        ),
        "token_type": "Bearer",
    }


@auth_bp.post("/auth/register")
def register():
    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("Request body must be valid JSON.")

    try:
        data = register_schema.load(json_data)
    except ValidationError as exc:
        return error_response(
            "Validation failed.",
            status_code=422,
            error="Validation error",
            details=exc.messages,
        )

    normalized_email = data["email"].strip().lower()
    existing_user = User.query.filter_by(email=normalized_email).first()
    if existing_user:
        return error_response(
            "An account with this email already exists.",
            status_code=409,
            error="Conflict",
        )

    user = User(
        full_name=data["full_name"].strip(),
        email=normalized_email,
        password_hash=bcrypt.generate_password_hash(data["password"]).decode("utf-8"),
    )

    try:
        db.session.add(user)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return error_response(
            "An account with this email already exists.",
            status_code=409,
            error="Conflict",
        )

    return success_response(
        "Registration successful.",
        build_auth_payload(user),
        status_code=201,
    )


@auth_bp.post("/auth/login")
def login():
    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("Request body must be valid JSON.")

    try:
        data = login_schema.load(json_data)
    except ValidationError as exc:
        return error_response(
            "Validation failed.",
            status_code=422,
            error="Validation error",
            details=exc.messages,
        )

    normalized_email = data["email"].strip().lower()
    user = User.query.filter_by(email=normalized_email).first()
    if not user or not bcrypt.check_password_hash(user.password_hash, data["password"]):
        return error_response(
            "Invalid email or password.",
            status_code=401,
            error="Unauthorized",
        )

    return success_response("Login successful.", build_auth_payload(user))


@auth_bp.get("/auth/me")
@jwt_required()
def me():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))
    if not user:
        return error_response("User not found.", status_code=404, error="Not found")

    return success_response("User profile fetched.", {"user": user.to_dict()})
