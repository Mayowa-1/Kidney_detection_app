from __future__ import annotations

from flask import Flask, jsonify

from app.config import config_by_name
from app.extensions import bcrypt, cors, db, jwt, migrate
from app.routes import register_routes


def create_app(config_name: str | None = None) -> Flask:
    app = Flask(__name__)
    config_key = config_name or app.config.get("ENV") or "development"
    app.config.from_object(config_by_name.get(config_key, config_by_name["development"]))

    init_extensions(app)
    register_routes(app)
    register_error_handlers(app)

    return app


def init_extensions(app: Flask) -> None:
    db.init_app(app)
    migrate.init_app(app, db)
    bcrypt.init_app(app)
    jwt.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )


def register_error_handlers(app: Flask) -> None:
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"error": "Unauthorized", "message": "Token has expired"}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({"error": "Unauthorized", "message": "Invalid token"}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return (
            jsonify({"error": "Unauthorized", "message": "Authorization token required"}),
            401,
        )

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Not found", "message": "Route does not exist"}), 404

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return (
            jsonify(
                {
                    "error": "Internal server error",
                    "message": "Something went wrong while processing the request",
                }
            ),
            500,
        )
