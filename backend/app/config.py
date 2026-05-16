from __future__ import annotations

import os
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv


PROJECT_ROOT = Path(__file__).resolve().parents[2]
BACKEND_ROOT = Path(__file__).resolve().parents[1]

load_dotenv(BACKEND_ROOT / ".env")


def parse_origins(value: str | None) -> list[str]:
    if not value:
        return ["http://localhost:5173", "http://127.0.0.1:5173"]
    return [origin.strip() for origin in value.split(",") if origin.strip()]


def resolve_path(env_name: str, default: Path) -> Path:
    raw_value = os.getenv(env_name)
    if not raw_value:
        return default

    path = Path(raw_value)
    if path.is_absolute():
        return path

    return (BACKEND_ROOT / path).resolve()


class BaseConfig:
    SECRET_KEY = os.getenv(
        "SECRET_KEY", "dev-secret-change-me-use-at-least-32-characters"
    )
    JWT_SECRET_KEY = os.getenv(
        "JWT_SECRET_KEY", "dev-jwt-secret-change-me-use-at-least-32-characters"
    )
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        minutes=int(os.getenv("JWT_ACCESS_TOKEN_MINUTES", "60"))
    )
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(
        days=int(os.getenv("JWT_REFRESH_TOKEN_DAYS", "7"))
    )

    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg://postgres:postgres@localhost:5432/kidney_app",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    CORS_ORIGINS = parse_origins(os.getenv("CORS_ORIGINS"))
    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

    MODEL_PATH = resolve_path(
        "MODEL_PATH", PROJECT_ROOT / "ml" / "artifacts" / "kidney_model_pipeline.pkl"
    )
    FEATURE_NAMES_PATH = resolve_path(
        "FEATURE_NAMES_PATH", PROJECT_ROOT / "ml" / "artifacts" / "feature_names.json"
    )
    CONTRIBUTING_RULES_PATH = resolve_path(
        "CONTRIBUTING_RULES_PATH",
        PROJECT_ROOT / "ml" / "artifacts" / "contributing_factor_rules.json",
    )

    JSON_SORT_KEYS = False


class DevelopmentConfig(BaseConfig):
    DEBUG = True
    ENV = "development"


class TestingConfig(BaseConfig):
    TESTING = True
    ENV = "testing"
    SQLALCHEMY_DATABASE_URI = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=15)


class ProductionConfig(BaseConfig):
    DEBUG = False
    ENV = "production"

    SECRET_KEY = os.getenv("SECRET_KEY", BaseConfig.SECRET_KEY)
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", BaseConfig.JWT_SECRET_KEY)
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL", BaseConfig.SQLALCHEMY_DATABASE_URI
    )
    CORS_ORIGINS = parse_origins(os.getenv("CORS_ORIGINS"))


config_by_name = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}
