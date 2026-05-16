from __future__ import annotations

from flask import jsonify


def success_response(message: str, data: dict | None = None, status_code: int = 200):
    payload = {"message": message}
    if data:
        payload.update(data)
    return jsonify(payload), status_code


def error_response(
    message: str,
    status_code: int = 400,
    error: str = "Bad request",
    details: dict | None = None,
):
    payload = {"error": error, "message": message}
    if details:
        payload["details"] = details
    return jsonify(payload), status_code
